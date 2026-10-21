import { Text, View } from 'react-native';
import Animated, { FadeInDown, SlideInRight, useReducedMotion } from 'react-native-reanimated';

import { PulseBlock } from '@/components/pulse-block';
import { useFontClass } from '@/hooks/use-font-class';
import type { Itinerary } from '@/types/itinerary';

type ItineraryCardProps = {
  itinerary: Itinerary;
};

function dayLabel(totalDays: number) {
  return totalDays === 1 ? '1 day' : `${totalDays} days`;
}

export function ItinerarySkeleton() {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Composing the itinerary"
      className="gap-4 rounded-3xl border border-line bg-card px-4 py-5 dark:border-line-dark dark:bg-card-dark">
      <PulseBlock className="h-3 w-24 rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
      <PulseBlock className="h-8 w-3/5 rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
      <PulseBlock className="h-3 w-2/5 rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
      <View className="mt-2 gap-3">
        <PulseBlock className="h-16 w-full rounded-2xl bg-violet-soft dark:bg-violet-soft-dark" />
        <PulseBlock className="h-16 w-full rounded-2xl bg-violet-soft dark:bg-violet-soft-dark" />
      </View>
    </View>
  );
}

export function ItineraryCard({ itinerary }: ItineraryCardProps) {
  const reducedMotion = useReducedMotion();
  const display = useFontClass('display');
  const italic = useFontClass('italic');
  const body = useFontClass('body');
  const medium = useFontClass('medium');

  return (
    <Animated.View entering={reducedMotion ? undefined : SlideInRight.duration(420)}>
      <View className="gap-5 rounded-3xl border border-line bg-card px-4 py-5 dark:border-line-dark dark:bg-card-dark">
        <View className="h-1 w-12 rounded-full bg-pink" />
        <View className="gap-2">
          <Text
            className={`text-[13px] uppercase tracking-widest text-secondary dark:text-secondary-dark ${medium}`}>
            Itinerary
          </Text>
          <Text
            accessibilityRole="header"
            className={`text-4xl leading-tight text-ink dark:text-ink-dark ${italic}`}>
            {itinerary.destination}
          </Text>
          <Text className={`text-base leading-6 text-secondary dark:text-secondary-dark ${body}`}>
            {dayLabel(itinerary.totalDays)} · {itinerary.estimatedBudget}
          </Text>
        </View>

        {itinerary.highlights.length > 0 ? (
          <View className="gap-3">
            <Text className={`text-base text-ink dark:text-ink-dark ${medium}`}>Highlights</Text>
            <View className="flex-row flex-wrap gap-2">
              {itinerary.highlights.map((highlight, index) => (
                <View
                  key={`${highlight}-${index}`}
                  className="rounded-full bg-violet-soft px-3 py-2 dark:bg-violet-soft-dark">
                  <Text className={`text-base leading-5 text-violet-deep dark:text-ink-dark ${body}`}>
                    {highlight}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View className="gap-4">
          {itinerary.dailySchedule.map((day, index) => (
            <Animated.View
              key={`${day.day}-${index}`}
              entering={reducedMotion ? undefined : FadeInDown.duration(320).delay(80 + index * 50)}>
              <View className="gap-2">
                <View className="flex-row items-center gap-3">
                  <View className="h-9 min-w-9 items-center justify-center rounded-full bg-violet-deep px-2">
                    <Text className={`text-sm text-white ${display}`}>{day.day}</Text>
                  </View>
                  <Text className={`flex-1 text-lg leading-6 text-ink dark:text-ink-dark ${medium}`}>
                    {day.title}
                  </Text>
                </View>
                <View className="ml-4 gap-2 border-l border-line pl-4 dark:border-line-dark">
                  {day.activities.map((activity, activityIndex) => (
                    <Text
                      key={`${day.day}-${activityIndex}`}
                      className={`text-base leading-6 text-ink dark:text-ink-dark ${body}`}>
                      {activity}
                    </Text>
                  ))}
                </View>
              </View>
            </Animated.View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
