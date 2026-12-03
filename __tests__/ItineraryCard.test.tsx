import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import HomeScreen from '@/app/index';
import { ItineraryCard, ItinerarySkeleton } from '@/components/ItineraryCard';
import type { Itinerary } from '@/types/itinerary';
import * as travelClient from '@/services/travelClient';

import { renderWithProviders } from './test-utils';

jest.mock('@/services/travelClient', () => ({
  ...jest.requireActual('@/services/travelClient'),
  streamTravelChat: jest.fn(),
  requestItinerary: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const sampleItinerary: Itinerary = {
  destination: 'Marrakech',
  totalDays: 2,
  estimatedBudget: '$600–$850',
  highlights: ['Jemaa el-Fna at dusk', 'Atlas day trip'],
  dailySchedule: [
    {
      day: 1,
      title: 'Medina rhythms',
      activities: ['9:00 — Bahia Palace', '14:00 — Souk lunch', '18:30 — Jemaa el-Fna'],
    },
    {
      day: 2,
      title: 'Gardens & spice',
      activities: ['10:00 — Majorelle Garden', '16:00 — Atlas foothills tea'],
    },
  ],
};

describe('<ItineraryCard />', () => {
  it('shows destination, duration, budget, and day cards', async () => {
    await renderWithProviders(<ItineraryCard itinerary={sampleItinerary} />);

    expect(screen.getByRole('header', { name: 'Marrakech' })).toBeTruthy();
    expect(screen.getByText('2 days · $600–$850')).toBeTruthy();
    expect(screen.getByText('Medina rhythms')).toBeTruthy();
    expect(screen.getByText('9:00 — Bahia Palace')).toBeTruthy();
    expect(screen.getByText('Jemaa el-Fna at dusk')).toBeTruthy();
  });

  it('omits the highlights block when there are none', async () => {
    const withoutHighlights: Itinerary = { ...sampleItinerary, highlights: [] };
    await renderWithProviders(<ItineraryCard itinerary={withoutHighlights} />);
    expect(screen.queryByText('Highlights')).toBeNull();
  });
});

describe('<ItinerarySkeleton />', () => {
  it('exposes a progressbar while a plan is loading', async () => {
    await renderWithProviders(<ItinerarySkeleton />);
    expect(screen.getByLabelText('Composing the itinerary')).toBeTruthy();
  });
});

describe('HomeScreen itinerary mode', () => {
  const requestItinerary = travelClient.requestItinerary as jest.Mock;

  beforeEach(() => {
    requestItinerary.mockReset();
    requestItinerary.mockResolvedValue(sampleItinerary);
  });

  it('shows the itinerary hint after switching tabs', async () => {
    await renderWithProviders(<HomeScreen />);
    fireEvent.press(screen.getByRole('tab', { name: 'Itinerary' }));
    await waitFor(() => {
      expect(screen.getByText('A typed plan with days, budget, and highlights.')).toBeTruthy();
    });
  });

  it('prefills the prompt when a suggestion chip is selected', async () => {
    await renderWithProviders(<HomeScreen />);
    fireEvent.press(screen.getByRole('button', { name: 'Tokyo 3 Days' }));
    await waitFor(() => {
      expect(screen.getByDisplayValue('3 days in Tokyo on a budget')).toBeTruthy();
    });
  });

  it('calls the itinerary API when the user builds a trip', async () => {
    await renderWithProviders(<HomeScreen />);
    fireEvent.press(screen.getByRole('tab', { name: 'Itinerary' }));
    fireEvent.changeText(screen.getByTestId('trip-prompt'), '2 days in Marrakech');
    await waitFor(() => {
      expect(screen.getByDisplayValue('2 days in Marrakech')).toBeTruthy();
    });
    fireEvent.press(screen.getByTestId('generate-trip'));

    await waitFor(() => {
      expect(requestItinerary).toHaveBeenCalledWith('2 days in Marrakech', expect.any(AbortSignal));
    });
  });
});