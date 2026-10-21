import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { PulseBlock } from '@/components/pulse-block';
import { useFontClass } from '@/hooks/use-font-class';

type StreamingChatProps = {
  prompt: string;
  text: string;
  streaming: boolean;
};

function Caret() {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      opacity.set(1);
      return;
    }
    opacity.value = withRepeat(withTiming(0.15, { duration: 520 }), -1, true);
  }, [opacity, reducedMotion]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={style}>
      <View className="ml-1 h-4 w-2 rounded-full bg-violet-deep dark:bg-violet-bright" />
    </Animated.View>
  );
}

function AssistantSkeleton() {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Writing a reply" className="gap-3">
      <PulseBlock className="h-3 w-4/5 rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
      <PulseBlock className="h-3 w-full rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
      <PulseBlock className="h-3 w-2/3 rounded-full bg-violet-soft dark:bg-violet-soft-dark" />
    </View>
  );
}

export function StreamingChat({ prompt, text, streaming }: StreamingChatProps) {
  const reducedMotion = useReducedMotion();
  const body = useFontClass('body');
  const medium = useFontClass('medium');
  const waiting = streaming && text.length === 0;

  return (
    <Animated.View entering={reducedMotion ? undefined : FadeInUp.duration(280)}>
      <View className="gap-3">
        <View className="max-w-[90%] self-end rounded-3xl rounded-br-md bg-violet-deep px-4 py-3">
          <Text className={`text-base leading-6 text-white ${body}`}>{prompt}</Text>
        </View>

        <View className="gap-3 rounded-3xl rounded-bl-md border border-line bg-card px-4 py-4 dark:border-line-dark dark:bg-card-dark">
          <Text
            className={`text-[13px] uppercase tracking-widest text-secondary dark:text-secondary-dark ${medium}`}>
            {waiting ? 'Writing' : 'Wayfare'}
          </Text>
          {waiting ? (
            <AssistantSkeleton />
          ) : (
            <View accessibilityLiveRegion="polite">
              <Text className={`text-base leading-6 text-ink dark:text-ink-dark ${body}`}>{text}</Text>
              {streaming ? (
                <View className="mt-3 flex-row items-center">
                  <Caret />
                  <Text className={`text-base text-secondary dark:text-secondary-dark ${medium}`}>
                    Still writing
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}
