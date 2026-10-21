import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FIELD_NOTES } from '@/constants/suggestions';
import { BottomTabInset } from '@/constants/theme';
import { useFontClass } from '@/hooks/use-font-class';

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const display = useFontClass('display');
  const body = useFontClass('body');
  const medium = useFontClass('medium');
  const bottomPad = Math.max(insets.bottom, 12) + (Platform.OS === 'web' ? 96 : BottomTabInset + 24);

  return (
    <ScrollView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      contentContainerClassName="grow"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: bottomPad }}>
      <View className="w-full max-w-[800px] gap-6 self-center px-5">
        <View className="gap-2">
          <Text
            className={`text-[13px] uppercase tracking-widest text-violet-deep dark:text-violet-bright ${medium}`}>
            Field notes
          </Text>
          <Text
            accessibilityRole="header"
            className={`text-5xl leading-tight text-ink dark:text-ink-dark ${display}`}>
            Two ways to ask
          </Text>
          <Text className={`text-base leading-6 text-secondary dark:text-secondary-dark ${body}`}>
            The assistant writes in the open, token by token. The itinerary comes back as one typed
            plan: destination, days, budget, highlights, and a schedule.
          </Text>
        </View>

        <View className="gap-3">
          {FIELD_NOTES.map((note) => (
            <Pressable
              key={note.label}
              accessibilityRole="button"
              accessibilityLabel={`Plan ${note.label}`}
              accessibilityHint="Fills the trip description on the Plan tab"
              onPress={() => {
                router.push({ pathname: '/', params: { seed: note.prompt, mode: 'itinerary' } });
              }}
              className="min-h-11 gap-1 rounded-3xl border border-line bg-card px-4 py-4 active:opacity-80 dark:border-line-dark dark:bg-card-dark">
              <Text className={`text-lg text-ink dark:text-ink-dark ${medium}`}>{note.label}</Text>
              <Text className={`text-base leading-6 text-secondary dark:text-secondary-dark ${body}`}>
                {note.prompt}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
