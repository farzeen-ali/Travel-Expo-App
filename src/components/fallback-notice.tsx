import { Pressable, Text, View } from 'react-native';

import { useFontClass } from '@/hooks/use-font-class';

type FallbackNoticeProps = {
  title: string;
  message: string;
  detail?: string;
  onRetry?: () => void;
};

export function FallbackNotice({ title, message, detail, onRetry }: FallbackNoticeProps) {
  const body = useFontClass('body');
  const medium = useFontClass('medium');

  return (
    <View
      accessibilityRole="alert"
      className="gap-3 rounded-3xl border border-danger/30 bg-danger-soft px-4 py-4 dark:border-danger-dark/40 dark:bg-danger-soft-dark">
      <Text className={`text-base text-danger dark:text-danger-dark ${medium}`}>{title}</Text>
      <Text className={`text-base leading-6 text-ink dark:text-ink-dark ${body}`}>{message}</Text>
      {detail ? (
        <Text className={`text-sm leading-5 text-secondary dark:text-secondary-dark ${body}`}>{detail}</Text>
      ) : null}
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Try again"
          onPress={onRetry}
          className="min-h-11 items-center justify-center self-start rounded-full border border-danger px-4 active:opacity-80 dark:border-danger-dark">
          <Text className={`text-base text-danger dark:text-danger-dark ${medium}`}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
