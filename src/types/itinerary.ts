export type ItineraryDay = {
  day: number;
  title: string;
  activities: string[];
};

export type Itinerary = {
  destination: string;
  totalDays: number;
  estimatedBudget: string;
  highlights: string[];
  dailySchedule: ItineraryDay[];
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function parseItinerary(value: unknown): Itinerary {
  if (!value || typeof value !== 'object') {
    throw new Error('The itinerary did not match the expected shape.');
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.destination !== 'string' ||
    typeof record.totalDays !== 'number' ||
    typeof record.estimatedBudget !== 'string' ||
    !isStringArray(record.highlights) ||
    !Array.isArray(record.dailySchedule)
  ) {
    throw new Error('The itinerary did not match the expected shape.');
  }

  const dailySchedule = record.dailySchedule.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error('The itinerary did not match the expected shape.');
    }
    const day = entry as Record<string, unknown>;
    if (typeof day.day !== 'number' || typeof day.title !== 'string' || !isStringArray(day.activities)) {
      throw new Error('The itinerary did not match the expected shape.');
    }
    return {
      day: day.day,
      title: day.title,
      activities: day.activities,
    };
  });

  return {
    destination: record.destination,
    totalDays: record.totalDays,
    estimatedBudget: record.estimatedBudget,
    highlights: record.highlights,
    dailySchedule,
  };
}
