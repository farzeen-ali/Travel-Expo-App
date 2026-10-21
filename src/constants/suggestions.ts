export type TripSuggestion = {
  label: string;
  prompt: string;
};

export const TRIP_SUGGESTIONS: TripSuggestion[] = [
  {
    label: 'Paris Weekend',
    prompt: 'Paris weekend, first visit, mid-range budget, food and walking neighborhoods',
  },
  {
    label: 'Tokyo 3 Days',
    prompt: '3 days in Tokyo on a budget',
  },
  {
    label: 'Dubai Luxury',
    prompt: 'Dubai luxury, four days, design hotels and a desert evening',
  },
];

export const FIELD_NOTES: TripSuggestion[] = [
  ...TRIP_SUGGESTIONS,
  {
    label: 'Lisbon, slowly',
    prompt: '4 days in Lisbon on a budget, trams, miradouros, and long lunches',
  },
  {
    label: 'Mexico City food',
    prompt: '5 days in Mexico City focused on markets, mezcal, and neighborhoods',
  },
];
