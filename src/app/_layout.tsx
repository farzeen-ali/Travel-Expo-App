import '@/global.css';

import {
  PlayfairDisplay_600SemiBold_Italic,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import {
  SourceSerif4_400Regular,
  SourceSerif4_600SemiBold,
} from '@expo-google-fonts/source-serif-4';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppErrorBoundary } from '@/components/app-error-boundary';
import AppTabs from '@/components/app-tabs';
import { FontsLoadedContext } from '@/hooks/use-font-class';

SplashScreen.preventAutoHideAsync();

const WayfareLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#5B21B6',
    background: '#FAF5FF',
    card: '#FFFFFF',
    text: '#0F172A',
    border: '#E7DCF8',
    notification: '#9F1239',
  },
};

const WayfareDark = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#C4B5FD',
    background: '#120A1C',
    card: '#1C1229',
    text: '#F8F5FF',
    border: '#3A2A55',
    notification: '#FECDD3',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded, error] = useFonts({
    PlayfairDisplay_700Bold,
    PlayfairDisplay_600SemiBold_Italic,
    SourceSerif4_400Regular,
    SourceSerif4_600SemiBold,
  });

  if (!loaded && !error) {
    return null;
  }

  return (
    <FontsLoadedContext.Provider value={Boolean(loaded)}>
      <ThemeProvider value={colorScheme === 'dark' ? WayfareDark : WayfareLight}>
        <StatusBar style="auto" />
        <AnimatedSplashOverlay />
        <AppErrorBoundary>
          <AppTabs />
        </AppErrorBoundary>
      </ThemeProvider>
    </FontsLoadedContext.Provider>
  );
}
