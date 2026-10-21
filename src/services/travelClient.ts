import { fetch as expoFetch } from 'expo/fetch';

import { parseItinerary, type Itinerary } from '@/types/itinerary';
import { generateAPIUrl } from '@/utils/api-url';

const NETWORK_MESSAGE =
  'Wayfare could not reach the travel service. Check your connection and that the Expo server is running.';

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

async function readError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: unknown };
    if (typeof payload.error === 'string' && payload.error.length > 0) {
      return payload.error;
    }
  } catch {
    // The body was not JSON.
  }

  if (response.status === 429) {
    return "OpenAI's quota or rate limit was reached. Wait a moment, then try again.";
  }

  return 'The trip could not be generated. Try again in a moment.';
}

function toClientError(error: unknown): Error {
  if (error instanceof Error) {
    if (/network request failed|failed to fetch|network error|internet/i.test(error.message)) {
      return new Error(NETWORK_MESSAGE);
    }
    return error;
  }
  return new Error('The trip could not be generated. Try again in a moment.');
}

export async function streamTravelChat(
  prompt: string,
  onToken: (chunk: string) => void,
  signal: AbortSignal,
): Promise<void> {
  let response: Response;
  try {
    response = await expoFetch(generateAPIUrl('/api/chat'), {
      method: 'POST',
      headers: {
        Accept: 'text/plain',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw toClientError(error);
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const body = response.body;
  if (!body) {
    onToken(await response.text());
    return;
  }

  const reader = body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) onToken(chunk);
    }
    const tail = decoder.decode();
    if (tail) onToken(tail);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw toClientError(error);
  } finally {
    reader.releaseLock();
  }
}

export async function requestItinerary(prompt: string, signal: AbortSignal): Promise<Itinerary> {
  let response: Response;
  try {
    response = await expoFetch(generateAPIUrl('/api/itinerary'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw toClientError(error);
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The itinerary did not match the expected shape.');
  }

  return parseItinerary(payload);
}
