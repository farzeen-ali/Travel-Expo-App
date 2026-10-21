import { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FallbackNotice } from '@/components/fallback-notice';
import { ItineraryCard, ItinerarySkeleton } from '@/components/ItineraryCard';
import { StreamingChat } from '@/components/StreamingChat';
import { TRIP_SUGGESTIONS } from '@/constants/suggestions';
import { BottomTabInset } from '@/constants/theme';
import { useFontClass } from '@/hooks/use-font-class';
import { isAbortError, requestItinerary, streamTravelChat } from '@/services/travelClient';
import type { Itinerary } from '@/types/itinerary';

type Mode = 'chat' | 'itinerary';
type Phase = 'idle' | 'loading' | 'ready' | 'error';

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'chat', label: 'Assistant', hint: 'A live reply, written as it arrives.' },
  { id: 'itinerary', label: 'Itinerary', hint: 'A typed plan with days, budget, and highlights.' },
];

async function tap(kind: 'select' | 'press') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'select') {
      await Haptics.selectionAsync();
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Haptics are a courtesy, not part of the flow.
  }
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const params = useLocalSearchParams<{ seed?: string; mode?: string }>();
  const display = useFontClass('display');
  const italic = useFontClass('italic');
  const body = useFontClass('body');
  const medium = useFontClass('medium');

  const [mode, setMode] = useState<Mode>('chat');
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatText, setChatText] = useState('');
  const [chatPhase, setChatPhase] = useState<Phase>('idle');
  const [chatError, setChatError] = useState<string | null>(null);
  const [planPrompt, setPlanPrompt] = useState('');
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [planPhase, setPlanPhase] = useState<Phase>('idle');
  const [planError, setPlanError] = useState<string | null>(null);
  const [appliedSeed, setAppliedSeed] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const requestId = useRef(0);
  const chatTextRef = useRef('');
  const mounted = useRef(true);
  const scrollRef = useRef<ScrollView>(null);

  const phase = mode === 'chat' ? chatPhase : planPhase;
  const errorMessage = mode === 'chat' ? chatError : planError;
  const loading = phase === 'loading';
  const bottomPad = Math.max(insets.bottom, 12) + (Platform.OS === 'web' ? 84 : BottomTabInset);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const seed = typeof params.seed === 'string' ? params.seed : '';
  const seededMode = params.mode === 'itinerary' || params.mode === 'chat' ? params.mode : null;

  useEffect(() => {
    if (!seed) return;
    router.setParams({ seed: '', mode: '' });
  }, [seed]);

  if (seed && seed !== appliedSeed) {
    setAppliedSeed(seed);
    setDraft(seed);
    if (seededMode) setMode(seededMode);
  } else if (!seed && appliedSeed) {
    setAppliedSeed('');
  }

  const run = useCallback(async (nextMode: Mode, prompt: string) => {
    abortRef.current?.abort();
    const id = ++requestId.current;
    const controller = new AbortController();
    abortRef.current = controller;
    const stillCurrent = () => mounted.current && requestId.current === id;

    if (nextMode === 'chat') {
      chatTextRef.current = '';
      setChatPrompt(prompt);
      setChatText('');
      setChatError(null);
      setChatPhase('loading');
    } else {
      setPlanPrompt(prompt);
      setItinerary(null);
      setPlanError(null);
      setPlanPhase('loading');
    }

    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });

    try {
      if (nextMode === 'chat') {
        await streamTravelChat(
          prompt,
          (chunk) => {
            if (!stillCurrent()) return;
            chatTextRef.current += chunk;
            setChatText(chatTextRef.current);
          },
          controller.signal,
        );
        if (!stillCurrent()) return;
        setChatPhase(chatTextRef.current ? 'ready' : 'error');
        if (!chatTextRef.current) {
          setChatError('The assistant returned an empty reply.');
        }
      } else {
        const nextItinerary = await requestItinerary(prompt, controller.signal);
        if (!stillCurrent()) return;
        setItinerary(nextItinerary);
        setPlanPhase('ready');
      }
    } catch (error) {
      if (!stillCurrent()) return;
      if (isAbortError(error)) {
        if (nextMode === 'chat') {
          setChatPhase(chatTextRef.current ? 'ready' : 'idle');
        } else {
          setPlanPhase('idle');
        }
        return;
      }
      const message = error instanceof Error ? error.message : 'The trip could not be generated. Try again in a moment.';
      if (nextMode === 'chat') {
        setChatError(message);
        setChatPhase('error');
      } else {
        setPlanError(message);
        setPlanPhase('error');
      }
    }
  }, []);

  const submit = () => {
    const prompt = draft.trim();
    if (!prompt || loading) return;
    void tap('press');
    void run(mode, prompt);
  };

  const stop = () => {
    abortRef.current?.abort();
  };

  const retry = () => {
    const prompt = mode === 'chat' ? chatPrompt : planPrompt;
    if (!prompt) return;
    void run(mode, prompt);
  };

  const startOver = () => {
    abortRef.current?.abort();
    if (mode === 'chat') {
      chatTextRef.current = '';
      setChatText('');
      setChatPrompt('');
      setChatError(null);
      setChatPhase('idle');
      return;
    }
    setItinerary(null);
    setPlanPrompt('');
    setPlanError(null);
    setPlanPhase('idle');
  };

  const showChat = mode === 'chat' && (chatPhase === 'loading' || chatText.length > 0);
  const showPlan = mode === 'itinerary' && planPhase === 'loading';
  const showCard = mode === 'itinerary' && itinerary !== null;
  const showEmpty = phase === 'idle' && !showChat && !showCard;
  const showReset =
    (mode === 'chat' && (chatText.length > 0 || chatPhase === 'error')) ||
    (mode === 'itinerary' && (itinerary !== null || planPhase === 'error'));
  const modeHint = MODES.find((item) => item.id === mode)?.hint ?? '';

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark" style={{ paddingTop: insets.top }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="grow"
          contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="w-full max-w-[800px] gap-6 self-center px-5 pt-4">
            <View className="gap-2">
              <Text
                className={`text-[13px] uppercase tracking-widest text-violet-deep dark:text-violet-bright ${medium}`}>
                Wayfare
              </Text>
              <Text
                accessibilityRole="header"
                className={`text-5xl leading-tight text-ink dark:text-ink-dark ${display}`}>
                Where next?
              </Text>
              <Text className={`text-base leading-6 text-secondary dark:text-secondary-dark ${italic}`}>
                {modeHint}
              </Text>
            </View>

            <View accessibilityRole="tablist" className="flex-row rounded-full bg-violet-soft p-1 dark:bg-violet-soft-dark">
              {MODES.map((item) => {
                const selected = item.id === mode;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="tab"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      void tap('select');
                      setMode(item.id);
                    }}
                    className={`min-h-11 flex-1 items-center justify-center rounded-full px-3 ${
                      selected ? 'bg-card dark:bg-card-dark' : 'bg-transparent'
                    }`}>
                    <Text
                      className={`text-base ${selected ? 'text-ink dark:text-ink-dark' : 'text-secondary dark:text-secondary-dark'} ${medium}`}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
              keyboardShouldPersistTaps="handled">
              {TRIP_SUGGESTIONS.map((suggestion) => {
                const selected = draft === suggestion.prompt;
                return (
                  <Pressable
                    key={suggestion.label}
                    accessibilityRole="button"
                    accessibilityLabel={suggestion.label}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      void tap('select');
                      setDraft(suggestion.prompt);
                    }}
                    className={`min-h-11 justify-center rounded-full border px-4 ${
                      selected
                        ? 'border-violet-deep bg-violet-soft dark:border-violet-bright dark:bg-violet-soft-dark'
                        : 'border-line bg-card dark:border-line-dark dark:bg-card-dark'
                    }`}>
                    <Text className={`text-base text-ink dark:text-ink-dark ${body}`}>{suggestion.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {showEmpty ? (
              <Text className={`text-base leading-6 text-secondary dark:text-secondary-dark ${body}`}>
                {mode === 'chat'
                  ? 'Name a city, a budget, or a handful of days. The reply streams in as it is written.'
                  : 'The same note comes back as a destination, a budget, highlights, and a day-by-day schedule.'}
              </Text>
            ) : null}

            {showChat ? (
              <StreamingChat
                key={chatPrompt}
                prompt={chatPrompt}
                text={chatText}
                streaming={chatPhase === 'loading'}
              />
            ) : null}

            {showPlan ? <ItinerarySkeleton /> : null}
            {showCard && itinerary ? <ItineraryCard key={planPrompt} itinerary={itinerary} /> : null}

            {phase === 'error' && errorMessage ? (
              <FallbackNotice title="Could not finish that trip" message={errorMessage} onRetry={retry} />
            ) : null}

            {showReset ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Start over"
                onPress={startOver}
                className="min-h-11 items-center justify-center self-start">
                <Text className={`text-base text-violet-deep dark:text-violet-bright ${medium}`}>Start over</Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>

        <View className="w-full max-w-[800px] self-center px-5 pt-2" style={{ paddingBottom: bottomPad }}>
          <View
            className={`gap-3 rounded-3xl border-2 bg-card px-3 py-3 dark:bg-card-dark ${
              focused ? 'border-violet-deep dark:border-violet-bright' : 'border-line dark:border-line-dark'
            }`}>
            <TextInput
              testID="trip-prompt"
              accessibilityLabel="Trip description"
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              multiline
              placeholder="3 days in Tokyo on a budget"
              placeholderTextColor={colorScheme === 'dark' ? '#D4CCE4' : '#4C4660'}
              className={`min-h-[88px] px-2 py-1 text-base text-ink placeholder:text-secondary dark:text-ink-dark dark:placeholder:text-secondary-dark ${body}`}
              style={{ textAlignVertical: 'top' }}
              maxLength={2000}
            />
            <View className="flex-row items-center justify-between gap-3">
              <Text className={`px-2 text-sm text-secondary dark:text-secondary-dark ${body}`}>
                {draft.length > 1600 ? `${draft.length}/2000` : ' '}
              </Text>
              <Pressable
                testID="generate-trip"
                accessibilityRole="button"
                accessibilityLabel={loading ? 'Stop generating' : mode === 'chat' ? 'Ask Wayfare' : 'Build itinerary'}
                accessibilityHint={modeHint}
                disabled={!loading && draft.trim().length === 0}
                onPress={loading ? stop : submit}
                className={`min-h-12 min-w-36 items-center justify-center rounded-2xl px-4 ${
                  !loading && draft.trim().length === 0
                    ? 'bg-violet-deep opacity-40'
                    : 'bg-violet-deep active:bg-violet-pressed'
                }`}>
                <Text className={`text-base text-white ${medium}`}>
                  {loading ? 'Stop' : mode === 'chat' ? 'Ask Wayfare' : 'Build itinerary'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
