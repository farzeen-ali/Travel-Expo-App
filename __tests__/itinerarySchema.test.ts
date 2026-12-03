import { itinerarySchema } from '@/schemas/itinerarySchema';
import { parseItinerary } from '@/types/itinerary';

const validItinerary = {
  destination: 'Tokyo',
  totalDays: 3,
  estimatedBudget: '$900–$1,200',
  highlights: ['Tsukiji breakfast', 'Shibuya at dusk', 'TeamLab Planets'],
  dailySchedule: [
    {
      day: 1,
      title: 'Old Tokyo & river views',
      activities: [
        '9:00 — Asakusa and Senso-ji',
        '12:30 — Ueno lunch',
        '16:00 — Sumida River walk',
      ],
    },
    {
      day: 2,
      title: 'Neon & noodles',
      activities: ['10:00 — Meiji Shrine', '13:00 — Harajuku crepes', '19:00 — Shinjuku ramen'],
    },
    {
      day: 3,
      title: 'Markets & museum day',
      activities: ['8:30 — Tsukiji outer market', '14:00 — Ginza gallery', '17:30 — Tokyo Station'],
    },
  ],
};

describe('itinerarySchema (Zod)', () => {
  it('accepts a complete AI-shaped itinerary payload', () => {
    const result = itinerarySchema.safeParse(validItinerary);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.destination).toBe('Tokyo');
      expect(result.data.dailySchedule).toHaveLength(3);
    }
  });

  it('rejects missing destination', () => {
    const { destination: _, ...incomplete } = validItinerary;
    const result = itinerarySchema.safeParse(incomplete);
    expect(result.success).toBe(false);
  });

  it('rejects negative or zero trip length', () => {
    expect(itinerarySchema.safeParse({ ...validItinerary, totalDays: -2 }).success).toBe(false);
    expect(itinerarySchema.safeParse({ ...validItinerary, totalDays: 0 }).success).toBe(false);
  });

  it('rejects an empty day-by-day schedule', () => {
    const result = itinerarySchema.safeParse({ ...validItinerary, dailySchedule: [] });
    expect(result.success).toBe(false);
  });

  it('rejects malformed day entries', () => {
    const broken = {
      ...validItinerary,
      dailySchedule: [{ day: 'one', title: 'Broken', activities: ['Only string activities allowed'] }],
    };
    expect(itinerarySchema.safeParse(broken).success).toBe(false);
  });
});

describe('parseItinerary (client guard)', () => {
  it('returns a typed itinerary for valid JSON', () => {
    const parsed = parseItinerary(validItinerary);
    expect(parsed.destination).toBe('Tokyo');
    expect(parsed.dailySchedule[0].activities.length).toBeGreaterThan(0);
  });

  it('throws without crashing on null or non-object input', () => {
    expect(() => parseItinerary(null)).toThrow(/expected shape/i);
    expect(() => parseItinerary('Tokyo')).toThrow(/expected shape/i);
  });

  it('throws when daily activities are not strings', () => {
    const bad = {
      ...validItinerary,
      dailySchedule: [{ day: 1, title: 'Day 1', activities: [123] }],
    };
    expect(() => parseItinerary(bad)).toThrow(/expected shape/i);
  });
});