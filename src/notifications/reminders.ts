/**
 * Daily practice reminders, as local notifications (no server or push
 * credentials needed).
 *
 * Instead of one fixed repeating notification, the next seven days are
 * scheduled individually so each message can be personal (streak, goal) and
 * today's reminder is skipped once the daily goal is met. The schedule is
 * rebuilt whenever the app opens or a session is completed.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { liveStreak, type ProgressState, todayXp } from '@/store/progress';

const CHANNEL = 'practice-reminders';
const DAYS = 7;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Practice reminders',
    description: 'A daily nudge to keep your reading streak going',
    importance: AndroidImportance.HIGH,
  });
}

/** Asks for notification permission. Returns whether reminders can be shown. */
export async function requestReminderPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  return asked.granted;
}

const FRESH = [
  { title: 'Time to read some music', body: 'Five minutes today keeps your sight-reading sharp.' },
  { title: 'Your staff is waiting', body: 'A quick lesson now beats a long one someday.' },
  { title: 'Practice makes fluent', body: 'Read a few bars and earn today’s XP.' },
  { title: 'Ready for a little Mozart?', body: 'Every great reader started with one note a day.' },
];

function message(state: ProgressState, dayOffset: number) {
  const streak = liveStreak(state) + (dayOffset > 0 && todayXp(state) > 0 ? dayOffset : 0);
  if (streak >= 2) {
    return { title: `Keep your ${streak}-day streak alive 🔥`, body: `A short session keeps it going. Goal: ${state.settings.dailyGoal} XP.` };
  }
  return FRESH[(new Date().getDate() + dayOffset) % FRESH.length];
}

/** Rebuilds the reminder schedule from the current progress and settings. */
export async function syncReminder(state: ProgressState): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!state.settings.reminder || !state.onboarded) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await ensureChannel();

  const { reminderHour: hour, reminderMinute: minute, dailyGoal } = state.settings;
  const now = new Date();
  const goalMetToday = todayXp(state) >= dailyGoal;
  for (let d = 0; d < DAYS; d++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, hour, minute, 0, 0);
    if (at.getTime() <= now.getTime() + 60_000) continue;
    if (d === 0 && goalMetToday) continue;
    await Notifications.scheduleNotificationAsync({
      content: { ...message(state, d), sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    });
  }
}
