import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { TextEncoder, TextDecoder } from 'util';

import HomeScreen from '@/app/index';
import { FallbackNotice } from '@/components/fallback-notice';
import { StreamingChat } from '@/components/StreamingChat';
import { fetch as expoFetch } from 'expo/fetch';

import { assertTripPrompt, publicAiError, TripRequestError } from '@/services/aiService';
import * as travelClient from '@/services/travelClient';

const { streamTravelChat: realStreamTravelChat } =
  jest.requireActual<typeof import('@/services/travelClient')>('@/services/travelClient');

import { renderWithProviders } from './test-utils';

jest.mock('@/services/travelClient', () => ({
  ...jest.requireActual('@/services/travelClient'),
  streamTravelChat: jest.fn(),
  requestItinerary: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder as typeof global.TextEncoder;
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder as typeof global.TextDecoder;
}

describe('assertTripPrompt', () => {
  it('returns a trimmed prompt from a valid JSON body', async () => {
    const request = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt: '  Kyoto in autumn  ' }),
    });
    await expect(assertTripPrompt(request)).resolves.toBe('Kyoto in autumn');
  });

  it('rejects empty prompts with a TripRequestError', async () => {
    const request = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt: '   ' }),
    });
    await expect(assertTripPrompt(request)).rejects.toBeInstanceOf(TripRequestError);
  });
});

describe('publicAiError', () => {
  it('maps TripRequestError to a client-safe message', () => {
    const error = new TripRequestError('Describe a destination first.', 400);
    expect(publicAiError(error)).toEqual({
      message: 'Describe a destination first.',
      status: 400,
    });
  });

  it('falls back to a generic message for unknown failures', () => {
    expect(publicAiError(new Error('boom')).message).toMatch(/could not be generated/i);
  });
});

describe('streamTravelChat', () => {
  const mockFetch = expoFetch as jest.Mock;

  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('streams incremental text through the token callback', async () => {
    const encoder = new TextEncoder();
    const chunks = ['Pack ', 'light ', 'for Lisbon.'];
    let readIndex = 0;

    const body = {
      getReader: () => ({
        read: jest.fn(async () => {
          if (readIndex >= chunks.length) return { done: true, value: undefined };
          const value = encoder.encode(chunks[readIndex++]);
          return { done: false, value };
        }),
        releaseLock: jest.fn(),
      }),
    };

    mockFetch.mockResolvedValue({
      ok: true,
      body,
      text: async () => chunks.join(''),
    });

    const tokens: string[] = [];
    await realStreamTravelChat('Lisbon weekend', (chunk) => tokens.push(chunk), new AbortController().signal);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/chat$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ prompt: 'Lisbon weekend' }),
      }),
    );
    expect(tokens.join('')).toBe('Pack light for Lisbon.');
  });

  it('surfaces network failures as a readable error', async () => {
    mockFetch.mockRejectedValue(new Error('Network request failed'));

    await expect(
      realStreamTravelChat('Anywhere', () => {}, new AbortController().signal),
    ).rejects.toThrow(/could not reach the travel service/i);
  });
});

describe('<StreamingChat />', () => {
  it('shows a writing skeleton while streaming with no text yet', async () => {
    await renderWithProviders(
      <StreamingChat prompt="Barcelona food crawl" text="" streaming />,
    );
    expect(screen.getByLabelText('Writing a reply')).toBeTruthy();
    expect(screen.getByText('Barcelona food crawl')).toBeTruthy();
    expect(screen.getByText('Writing')).toBeTruthy();
  });

  it('renders streamed assistant text and a still-writing indicator', async () => {
    await renderWithProviders(
      <StreamingChat prompt="Barcelona food crawl" text="Start near La Boqueria" streaming />,
    );
    expect(screen.getByText('Start near La Boqueria')).toBeTruthy();
    expect(screen.getByText('Still writing')).toBeTruthy();
  });

  it('shows the completed reply without the streaming indicator', async () => {
    await renderWithProviders(
      <StreamingChat prompt="Barcelona food crawl" text="Done." streaming={false} />,
    );
    expect(screen.getByText('Done.')).toBeTruthy();
    expect(screen.queryByText('Still writing')).toBeNull();
  });
});

describe('<FallbackNotice />', () => {
  it('offers retry when generation fails', async () => {
    const onRetry = jest.fn();
    await render(
      <FallbackNotice title="Could not finish" message="Quota reached." onRetry={onRetry} />,
    );
    fireEvent.press(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('HomeScreen chat flow', () => {
  const streamTravelChat = travelClient.streamTravelChat as jest.Mock;

  beforeEach(() => {
    streamTravelChat.mockReset();
  });

  it('submits a travel prompt and renders streamed assistant text', async () => {
    streamTravelChat.mockImplementation(async (_prompt, onToken) => {
      onToken('First ');
      onToken('paragraph.');
    });

    await renderWithProviders(<HomeScreen />);
    fireEvent.changeText(screen.getByTestId('trip-prompt'), '3 days in Prague');
    await waitFor(() => {
      expect(screen.getByDisplayValue('3 days in Prague')).toBeTruthy();
    });
    fireEvent.press(screen.getByTestId('generate-trip'));

    await waitFor(() => {
      expect(streamTravelChat).toHaveBeenCalledWith(
        '3 days in Prague',
        expect.any(Function),
        expect.any(AbortSignal),
      );
    });

    expect(await screen.findByText(/First paragraph\./)).toBeTruthy();
  });

  it('shows an error notice when streaming fails', async () => {
    streamTravelChat.mockRejectedValue(
      new Error(
        'Wayfare could not reach the travel service. Check your connection and that the Expo server is running.',
      ),
    );

    await renderWithProviders(<HomeScreen />);
    fireEvent.changeText(screen.getByTestId('trip-prompt'), 'Remote island trek');
    await waitFor(() => {
      expect(screen.getByDisplayValue('Remote island trek')).toBeTruthy();
    });
    fireEvent.press(screen.getByTestId('generate-trip'));

    expect(await screen.findByText(/Could not finish that trip/i)).toBeTruthy();
    expect(await screen.findByText(/could not reach the travel service/i)).toBeTruthy();
  });
});