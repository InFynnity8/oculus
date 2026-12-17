import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { preloadRange } from '@/audio';
import { FontFiles } from '@/constants/theme';
import { useIsDark, useTheme } from '@/hooks/use-theme';
import { syncReminder } from '@/notifications/reminders';
import { getProgress, todayXp, useProgress } from '@/store/progress';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const c = useTheme();
  const dark = useIsDark();
  // Rebuild the reminder schedule whenever what it depends on changes
  // (today's XP decides whether today's reminder is still needed).
  const reminderKey = useProgress(
    (s) => `${s.onboarded}|${s.settings.reminder}|${s.settings.reminderHour}:${s.settings.reminderMinute}|${s.settings.dailyGoal}|${todayXp(s)}|${s.streak}`,
  );
  useEffect(() => {
    syncReminder(getProgress()).catch(() => {});
  }, [reminderKey]);

  const [loaded, error] = useFonts({ Bravura: require('@/assets/fonts/Bravura.otf'), ...FontFiles });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
      // Warm the piano samples for the most common range in the background.
      if (Platform.OS !== 'web') setTimeout(() => preloadRange(48, 84), 600);
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.background, card: c.surface, text: c.text, border: c.border, primary: c.primary } };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={theme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="lesson/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="trainer/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="piece/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
