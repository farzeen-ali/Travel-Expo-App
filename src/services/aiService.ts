/**
 * Server-only travel model handlers.
 * Import this module from Expo Router API routes (`+api.ts`) only.
 * OPENAI_API_KEY stays on the server. Do not prefix it with EXPO_PUBLIC_.
 */
import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { z } from 'zod';

const DEFAULT_MODEL = 'gpt-6-luna';
const MAX_PROMPT_LENGTH = 2000;

const ASSISTANT_INSTRUCTIONS = [
  'You are Wayfare, a travel editor.',
  'Answer in plain prose someone can read while packing.',
  'Open with the shape of the trip, then name neighborhoods, meals, and budget moves.',
  'Write about 160 to 220 words in short paragraphs.',
  'Do not use markdown, headings, or bullet characters.',
].join(' ');

const ITINERARY_INSTRUCTIONS = [
  'You are Wayfare, a travel editor who writes realistic day-by-day plans.',
  'Match totalDays to the request. Use 3 days when the request does not specify.',
  'estimatedBudget is a human-readable range with a currency.',
  'highlights contains 3 or 4 specific moments.',
  'Each day has a title and 3 or 4 activities with place names and a rough time of day.',
  'Honor cues such as budget or luxury.',
].join(' ');

export const itinerarySchema = z.object({
  destination: z.string().describe('City or region the plan is for'),
  totalDays: z.number().describe('Number of days in the plan'),
  estimatedBudget: z
    .string()
    .describe('Human-readable budget range with currency, such as $800–$1,200'),
  highlights: z.array(z.string()).describe('Three or four specific moments'),
  dailySchedule: z.array(
    z.object({
      day: z.number().describe('Day number starting at 1'),
      title: z.string().describe('Short theme for the day'),
      activities: z
        .array(z.string())
        .describe('Three or four concrete activities with place names and a rough time of day'),
    }),
  ),
});

export type Itinerary = z.infer<typeof itinerarySchema>;

export class TripRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'TripRequestError';
    this.status = status;
  }
}

function getOpenAIKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new TripRequestError(
      'Add OPENAI_API_KEY to a .env file in the project root, then restart Expo.',
      500,
    );
  }
  return key;
}

function getModel(): string {
  return process.env.OPENAI_MODEL || DEFAULT_MODEL;
}

export async function assertTripPrompt(request: Request): Promise<string> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new TripRequestError('Send a JSON body with a prompt.', 400);
  }

  const prompt =
    typeof body === 'object' && body !== null && 'prompt' in body
      ? (body as { prompt: unknown }).prompt
      : undefined;

  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    throw new TripRequestError('Describe a destination first.', 400);
  }

  const trimmed = prompt.trim();
  if (trimmed.length > MAX_PROMPT_LENGTH) {
    throw new TripRequestError('Keep the trip description under 2000 characters.', 400);
  }

  return trimmed;
}

export function streamTravelAssistant(prompt: string, abortSignal?: AbortSignal) {
  const provider = createOpenAI({ apiKey: getOpenAIKey() });

  return streamText({
    model: provider(getModel() as 'gpt-6-luna'),
    system: ASSISTANT_INSTRUCTIONS,
    prompt,
    maxOutputTokens: 700,
    abortSignal,
  });
}

export async function generateStructuredItinerary(
  prompt: string,
  abortSignal?: AbortSignal,
): Promise<Itinerary> {
  const client = new OpenAI({ apiKey: getOpenAIKey() });
  const response = await client.responses.parse(
    {
      model: getModel(),
      instructions: ITINERARY_INSTRUCTIONS,
      input: prompt,
      max_output_tokens: 2500,
      text: {
        format: zodTextFormat(itinerarySchema, 'itinerary'),
      },
    },
    { signal: abortSignal },
  );

  const parsed = response.output_parsed;
  if (!parsed) {
    throw new TripRequestError('The model returned an empty itinerary.', 502);
  }

  const itinerary = itinerarySchema.parse(parsed);
  return {
    ...itinerary,
    totalDays: Math.max(1, Math.round(itinerary.totalDays)),
    dailySchedule: itinerary.dailySchedule.map((day) => ({
      ...day,
      day: Math.max(1, Math.round(day.day)),
    })),
  };
}

function readStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  if ('status' in error && typeof error.status === 'number') return error.status;
  if ('statusCode' in error && typeof error.statusCode === 'number') return error.statusCode;
  return undefined;
}

export function publicAiError(error: unknown): { message: string; status: number } {
  if (error instanceof TripRequestError) {
    return { message: error.message, status: error.status };
  }

  const status = readStatus(error);
  if (status === 401) {
    return {
      message: 'The OpenAI key was rejected. Check OPENAI_API_KEY in .env and restart Expo.',
      status: 401,
    };
  }
  if (status === 404) {
    return {
      message: 'The configured model is unavailable. Set OPENAI_MODEL in .env to a model your key can access.',
      status: 404,
    };
  }
  if (status === 429) {
    return {
      message: "OpenAI's quota or rate limit was reached. Wait a moment, then try again.",
      status: 429,
    };
  }
  if (status === 400) {
    return {
      message: 'That request was rejected. Try a shorter description.',
      status: 400,
    };
  }

  return {
    message: 'The trip could not be generated. Try again in a moment.',
    status: status && status >= 400 ? status : 502,
  };
}
