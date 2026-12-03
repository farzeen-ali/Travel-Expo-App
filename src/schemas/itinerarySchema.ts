import { z } from 'zod';

export const itinerarySchema = z.object({
  destination: z.string().min(1).describe('City or region the plan is for'),
  totalDays: z.number().min(1).describe('Number of days in the plan'),
  estimatedBudget: z
    .string()
    .min(1)
    .describe('Human-readable budget range with currency, such as $800–$1,200'),
  highlights: z.array(z.string().min(1)).min(1).describe('Three or four specific moments'),
  dailySchedule: z
    .array(
      z.object({
        day: z.number().min(1).describe('Day number starting at 1'),
        title: z.string().min(1).describe('Short theme for the day'),
        activities: z
          .array(z.string().min(1))
          .min(1)
          .describe('Three or four concrete activities with place names and a rough time of day'),
      }),
    )
    .min(1),
});

export type ItinerarySchema = z.infer<typeof itinerarySchema>;