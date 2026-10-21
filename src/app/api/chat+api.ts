import { assertTripPrompt, publicAiError, streamTravelAssistant } from '@/services/aiService';

export async function POST(request: Request) {
  try {
    const prompt = await assertTripPrompt(request);
    const result = streamTravelAssistant(prompt, request.signal);
    return result.toTextStreamResponse({
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Encoding': 'none',
      },
    });
  } catch (error) {
    const { message, status } = publicAiError(error);
    return Response.json({ error: message }, { status });
  }
}
