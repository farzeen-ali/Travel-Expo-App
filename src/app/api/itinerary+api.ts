import {
  assertTripPrompt,
  generateStructuredItinerary,
  publicAiError,
} from '@/services/aiService';

export async function POST(request: Request) {
  try {
    const prompt = await assertTripPrompt(request);
    const itinerary = await generateStructuredItinerary(prompt, request.signal);
    return Response.json(itinerary);
  } catch (error) {
    const { message, status } = publicAiError(error);
    return Response.json({ error: message }, { status });
  }
}
