/**
 * Learner progress: XP, streaks, lesson stars, per-note mastery, trainer
 * records, achievements, compositions and settings. A tiny external store
 * (useSyncExternalStore) persisted to on-device key-value storage.
 */
import { useSyncExternalStore } from 'react';
import { Appearance, Platform } from 'react-native';

import { setSoundEnabled } from '@/audio';
import type { AccentName } from '@/constants/theme';
import type { NamingSystem } from '@/theory/pitch';
import type { ScoreNote, TimeSignature } from '@/theory/rhythm';

import { readItem, writeItem } from './storage';

const KEY = 'oculus.progress.v1';

export type Experience = 'new' | 'some' | 'reader';

export interface LessonRecord {
  stars: number;
  best: number; // best accuracy 0–1
  attempts: number;
  completedAt: number;
}

export interface NoteStat {
  seen: number;
  correct: number;
  /** Rolling average response time in ms. */
  ms: number;
}

export interface TrainerRecord {
  bestScore: number;
  bestAccuracy: number;
  /** Best correct answers per minute (sprint mode). */
  bestRate: number;
  sessions: number;
}

export interface Composition {
  id: string;
  title: string;
  keyFifths: number;
  time: TimeSignature;
  tempo: number;
  notes: ScoreNote[];
  updatedAt: number;
}

export interface Settings {
  sound: boolean;
  haptics: boolean;
  naming: NamingSystem;
  keyboardLabels: boolean;
  dailyGoal: number;
  britishTerms: boolean;
  theme: ThemePreference;
  accent: AccentName;
  /** Daily practice reminder (local notification). */
  reminder: boolean;
  reminderHour: number;
  reminderMinute: number;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface ProgressState {
  onboarded: boolean;
  experience: Experience;
  xp: number;
  xpByDay: Record<string, number>;
  streak: number;
  longestStreak: number;
  lastActiveDay: string | null;
  lessons: Record<string, LessonRecord>;
  noteStats: Record<string, NoteStat>;
  trainers: Record<string, TrainerRecord>;
  totals: { answered: number; correct: number; notesRead: number; practiceMs: number; perfectLessons: number };
  achievements: Record<string, number>;
  compositions: Composition[];
  settings: Settings;
}

const DEFAULT_STATE: ProgressState = {
  onboarded: false,
  experience: 'new',
  xp: 0,
  xpByDay: {},
  streak: 0,
  longestStreak: 0,
  lastActiveDay: null,
  lessons: {},
  noteStats: {},
  trainers: {},
  totals: { answered: 0, correct: 0, notesRead: 0, practiceMs: 0, perfectLessons: 0 },
  achievements: {},
  compositions: [],
  settings: {
    sound: true,
    haptics: true,
    naming: 'letters',
    keyboardLabels: true,
    dailyGoal: 30,
    britishTerms: false,
    theme: 'system',
    accent: 'emerald',
    reminder: false,
    reminderHour: 19,
    reminderMinute: 0,
  },
};

function load(): ProgressState {
  const raw = readItem(KEY);
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      totals: { ...DEFAULT_STATE.totals, ...parsed.totals },
      settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function applyTheme(theme: ThemePreference) {
  // Native override so system UI (tab bar, alerts, keyboard) follows the choice too.
  if (Platform.OS === 'web') return;
  try {
    Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
  } catch {
    // older runtimes: the in-app theme hook still honours the preference
  }
}

let state: ProgressState = load();
setSoundEnabled(state.settings.sound);
applyTheme(state.settings.theme);
const listeners = new Set<() => void>();
let savePending = false;

function emit() {
  listeners.forEach((l) => l());
  // Persist right away (batched per tick), so nothing is lost if the app is
  // closed or the page reloads straight after a change.
  if (savePending) return;
  savePending = true;
  queueMicrotask(() => {
    savePending = false;
    writeItem(KEY, JSON.stringify(state));
  });
}

function update(fn: (s: ProgressState) => ProgressState) {
  state = fn(state);
  emit();
}

export function getProgress(): ProgressState {
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/**
 * Subscribe to a slice of progress. The selector must return a primitive or an
 * existing slice of state (never a freshly built object) to stay referentially stable.
 */
export function useProgress<T>(selector: (s: ProgressState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

// ---------------------------------------------------------------- dates

export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const pa = new Date(`${a}T12:00:00`);
  const pb = new Date(`${b}T12:00:00`);
  return Math.round((pb.getTime() - pa.getTime()) / 86400000);
}

/** Streak shown to the user: broken if the last activity was before yesterday. */
export function liveStreak(s: ProgressState): number {
  if (!s.lastActiveDay) return 0;
  return daysBetween(s.lastActiveDay, dayKey()) <= 1 ? s.streak : 0;
}

export function todayXp(s: ProgressState): number {
  return s.xpByDay[dayKey()] ?? 0;
}

// ---------------------------------------------------------------- ranks

export const RANKS = [
  { name: 'Novice', xp: 0 },
  { name: 'Apprentice', xp: 150 },
  { name: 'Student', xp: 400 },
  { name: 'Musician', xp: 900 },
  { name: 'Performer', xp: 1800 },
  { name: 'Soloist', xp: 3200 },
  { name: 'Virtuoso', xp: 5500 },
  { name: 'Maestro', xp: 9000 },
] as const;

export function rankFor(xp: number) {
  let i = 0;
  while (i < RANKS.length - 1 && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i];
  const next = RANKS[i + 1];
  return {
    index: i,
    name: cur.name,
    next: next?.name ?? null,
    progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1,
    toNext: next ? next.xp - xp : 0,
  };
}

// ---------------------------------------------------------------- achievements

export const ACHIEVEMENTS = [
  { id: 'first-lesson', title: 'First Steps', detail: 'Complete your first lesson', icon: 'flag' },
  { id: 'perfect', title: 'Flawless', detail: 'Finish a lesson with 100% accuracy', icon: 'star' },
  { id: 'streak-3', title: 'In Rhythm', detail: 'Practice 3 days in a row', icon: 'flame' },
  { id: 'streak-7', title: 'Devoted', detail: 'Practice 7 days in a row', icon: 'flame' },
  { id: 'streak-30', title: 'Conservatory Habit', detail: 'Practice 30 days in a row', icon: 'trophy' },
  { id: 'notes-100', title: 'Note Reader', detail: 'Read 100 notes correctly', icon: 'eye' },
  { id: 'notes-1000', title: 'Fluent Reader', detail: 'Read 1,000 notes correctly', icon: 'eye' },
  { id: 'speed-30', title: 'Speed Reader', detail: 'Name 30 notes in one minute', icon: 'bolt' },
  { id: 'unit-1', title: 'Treble Tamer', detail: 'Finish the Treble Clef unit', icon: 'music' },
  { id: 'grand', title: 'Grand Staff', detail: 'Finish the Bass Clef & Grand Staff unit', icon: 'music' },
  { id: 'composer', title: 'Composer', detail: 'Save your first composition', icon: 'pencil' },
  { id: 'sight-reader', title: 'Sight-Reader', detail: 'Complete 10 sight-reading pieces', icon: 'book' },
  { id: 'xp-1000', title: 'Dedicated', detail: 'Earn 1,000 XP', icon: 'trophy' },
] as const;

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];

/** Grants any newly earned achievements. Returns the ids just unlocked. */
function evaluateAchievements(s: ProgressState, extra: AchievementId[] = []): { next: ProgressState; unlocked: AchievementId[] } {
  const earned: AchievementId[] = [...extra];
  const done = Object.keys(s.lessons).length;
  if (done >= 1) earned.push('first-lesson');
  if (s.totals.perfectLessons >= 1) earned.push('perfect');
  if (s.streak >= 3) earned.push('streak-3');
  if (s.streak >= 7) earned.push('streak-7');
  if (s.streak >= 30) earned.push('streak-30');
  if (s.totals.notesRead >= 100) earned.push('notes-100');
  if (s.totals.notesRead >= 1000) earned.push('notes-1000');
  if (s.compositions.length >= 1) earned.push('composer');
  if (s.xp >= 1000) earned.push('xp-1000');
  if ((s.trainers['sight-reading']?.sessions ?? 0) + (s.trainers.repertoire?.sessions ?? 0) >= 10) earned.push('sight-reader');
  const unlocked = earned.filter((id, i) => !s.achievements[id] && earned.indexOf(id) === i);
  if (unlocked.length === 0) return { next: s, unlocked };
  const achievements = { ...s.achievements };
  unlocked.forEach((id) => (achievements[id] = Date.now()));
  return { next: { ...s, achievements }, unlocked };
}

// ---------------------------------------------------------------- actions

function withActivity(s: ProgressState, xp: number): ProgressState {
  const today = dayKey();
  let streak = s.streak;
  if (s.lastActiveDay !== today) {
    const gap = s.lastActiveDay ? daysBetween(s.lastActiveDay, today) : Infinity;
    streak = gap === 1 ? s.streak + 1 : 1;
  }
  return {
    ...s,
    xp: s.xp + xp,
    xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
    streak,
    longestStreak: Math.max(s.longestStreak, streak),
    lastActiveDay: today,
  };
}

export interface SessionResult {
  xp: number;
  answered: number;
  correct: number;
  notesRead: number;
  ms: number;
}

export function starsFor(accuracy: number): number {
  return accuracy >= 0.95 ? 3 : accuracy >= 0.8 ? 2 : 1;
}

export function completeLesson(lessonId: string, r: SessionResult, unitBadge?: AchievementId): AchievementId[] {
  let unlocked: AchievementId[] = [];
  update((s) => {
    const accuracy = r.answered ? r.correct / r.answered : 1;
    const prev = s.lessons[lessonId];
    const stars = Math.max(prev?.stars ?? 0, starsFor(accuracy));
    let next = withActivity(s, r.xp);
    next = {
      ...next,
      lessons: {
        ...next.lessons,
        [lessonId]: {
          stars,
          best: Math.max(prev?.best ?? 0, accuracy),
          attempts: (prev?.attempts ?? 0) + 1,
          completedAt: Date.now(),
        },
      },
      totals: {
        answered: next.totals.answered + r.answered,
        correct: next.totals.correct + r.correct,
        notesRead: next.totals.notesRead + r.notesRead,
        practiceMs: next.totals.practiceMs + r.ms,
        perfectLessons: next.totals.perfectLessons + (accuracy >= 1 ? 1 : 0),
      },
    };
    const ev = evaluateAchievements(next, unitBadge ? [unitBadge] : []);
    unlocked = ev.unlocked;
    return ev.next;
  });
  return unlocked;
}

export function completeTrainer(
  trainerId: string,
  r: SessionResult & { score: number; rate: number },
): { unlocked: AchievementId[]; newBest: boolean } {
  let unlocked: AchievementId[] = [];
  let newBest = false;
  update((s) => {
    const prev = s.trainers[trainerId];
    const accuracy = r.answered ? r.correct / r.answered : 0;
    newBest = !prev || r.score > prev.bestScore;
    let next = withActivity(s, r.xp);
    next = {
      ...next,
      trainers: {
        ...next.trainers,
        [trainerId]: {
          bestScore: Math.max(prev?.bestScore ?? 0, r.score),
          bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
          bestRate: Math.max(prev?.bestRate ?? 0, r.rate),
          sessions: (prev?.sessions ?? 0) + 1,
        },
      },
      totals: {
        ...next.totals,
        answered: next.totals.answered + r.answered,
        correct: next.totals.correct + r.correct,
        notesRead: next.totals.notesRead + r.notesRead,
        practiceMs: next.totals.practiceMs + r.ms,
      },
    };
    const ev = evaluateAchievements(next, r.rate >= 30 && trainerId.startsWith('notes') ? ['speed-30'] : []);
    unlocked = ev.unlocked;
    return ev.next;
  });
  return { unlocked, newBest };
}

/** Record a single note-reading answer for the mastery heat-map. */
export function recordNote(key: string, correct: boolean, ms: number) {
  const s = state;
  const prev = s.noteStats[key] ?? { seen: 0, correct: 0, ms: 0 };
  const seen = prev.seen + 1;
  state = {
    ...s,
    noteStats: {
      ...s.noteStats,
      [key]: {
        seen,
        correct: prev.correct + (correct ? 1 : 0),
        ms: prev.ms ? Math.round(prev.ms * 0.8 + Math.min(ms, 15000) * 0.2) : Math.min(ms, 15000),
      },
    },
  };
  emit();
}

export function finishOnboarding(experience: Experience, dailyGoal: number) {
  update((s) => ({ ...s, onboarded: true, experience, settings: { ...s.settings, dailyGoal } }));
}

export function updateSettings(patch: Partial<Settings>) {
  if (patch.sound !== undefined) setSoundEnabled(patch.sound);
  if (patch.theme !== undefined) applyTheme(patch.theme);
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function saveComposition(c: Composition): AchievementId[] {
  let unlocked: AchievementId[] = [];
  update((s) => {
    const others = s.compositions.filter((x) => x.id !== c.id);
    const ev = evaluateAchievements({ ...s, compositions: [{ ...c, updatedAt: Date.now() }, ...others] });
    unlocked = ev.unlocked;
    return ev.next;
  });
  return unlocked;
}

export function deleteComposition(id: string) {
  update((s) => ({ ...s, compositions: s.compositions.filter((c) => c.id !== id) }));
}

export function resetProgress() {
  update(() => ({ ...DEFAULT_STATE, onboarded: true, settings: state.settings }));
}
