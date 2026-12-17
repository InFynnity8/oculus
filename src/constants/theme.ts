import '@/global.css';

import { Platform } from 'react-native';

/**
 * Oculus design tokens.
 *
 * The palette is built around "ink & ivory": score paper is always ivory with
 * black engraving (like a real printed edition), while the chrome around it
 * adapts to light/dark mode. The accent (emerald by default) is the action
 * colour and can be changed in Settings; gold is reward.
 */
export const Colors = {
  light: {
    background: '#F5F4EF',
    surface: '#FFFFFF',
    surfaceAlt: '#ECEBE4',
    border: '#E0DED5',
    text: '#151A18',
    textSecondary: '#5B635F',
    textTertiary: '#8C938F',
    primary: '#0E8A5C',
    primarySoft: '#DCF2E8',
    onPrimary: '#FFFFFF',
    gold: '#C98A0B',
    goldSoft: '#FDF1D6',
    success: '#159E63',
    successSoft: '#DDF6EA',
    danger: '#E0384B',
    dangerSoft: '#FDE3E6',
    info: '#1F83D6',
    infoSoft: '#DDEEFD',
    flame: '#F2711C',
    tabBar: '#FFFFFF',
    shadow: 'rgba(21, 26, 24, 0.08)',
  },
  dark: {
    background: '#0D1110',
    surface: '#161B1A',
    surfaceAlt: '#1F2624',
    border: '#29312F',
    text: '#F2F1EC',
    textSecondary: '#A2AAA6',
    textTertiary: '#6D7672',
    primary: '#1DB07A',
    primarySoft: '#0F2E23',
    onPrimary: '#FFFFFF',
    gold: '#F5B841',
    goldSoft: '#3A2C10',
    success: '#2FD08A',
    successSoft: '#0F3325',
    danger: '#FF5C6C',
    dangerSoft: '#3D1419',
    info: '#4FB3FF',
    infoSoft: '#0F2A42',
    flame: '#FF8A3D',
    tabBar: '#121716',
    shadow: 'rgba(0, 0, 0, 0.4)',
  },
} as const;

/** Selectable accent colours. Emerald is the default brand colour. */
export type AccentName = 'emerald' | 'ocean' | 'violet' | 'rose';

export const Accents: Record<
  AccentName,
  { label: string; gradient: readonly [string, string]; light: { primary: string; primarySoft: string }; dark: { primary: string; primarySoft: string } }
> = {
  emerald: { label: 'Emerald', gradient: ['#064E3B', '#0E8A5C'], light: { primary: '#0E8A5C', primarySoft: '#DCF2E8' }, dark: { primary: '#1DB07A', primarySoft: '#0F2E23' } },
  ocean: { label: 'Ocean', gradient: ['#0B3D91', '#1E6FD9'], light: { primary: '#1565C0', primarySoft: '#DEEBFA' }, dark: { primary: '#3D8BFD', primarySoft: '#0F2542' } },
  violet: { label: 'Violet', gradient: ['#3A22B8', '#7A4DE0'], light: { primary: '#5B3DF5', primarySoft: '#ECE8FF' }, dark: { primary: '#8B6CFF', primarySoft: '#251E4A' } },
  rose: { label: 'Rose', gradient: ['#7A1F43', '#C2416B'], light: { primary: '#C2416B', primarySoft: '#FBE4EC' }, dark: { primary: '#F0628F', primarySoft: '#3A1424' } },
};

export type ThemeColors = { [K in keyof typeof Colors.light]: string };
export type ThemeColor = keyof ThemeColors;

/** Engraving colors: always ink on paper, independent of color scheme. */
export const Paper = {
  background: '#FFFDF7',
  ink: '#16161D',
  staff: '#3A3A44',
  faint: '#B9B5A8',
  active: '#1F6FD1',
  correct: '#159E63',
  wrong: '#E0384B',
  ghost: '#9A97A8',
} as const;

/**
 * Bundled typefaces (SIL OFL). Each weight is its own family because Android
 * cannot synthesise weights for custom fonts.
 * - Fraunces: editorial serif for display titles.
 * - Plus Jakarta Sans: UI and body text.
 */
export const FontFiles = {
  'Fraunces-SemiBold': require('@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf'),
  'Fraunces-Bold': require('@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf'),
  'Jakarta-Regular': require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  'Jakarta-Medium': require('@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf'),
  'Jakarta-SemiBold': require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
  'Jakarta-Bold': require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  'Jakarta-ExtraBold': require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
} as const;

export const Fonts = {
  sans: 'Jakarta-Regular',
  serif: 'Fraunces-SemiBold',
  mono: Platform.select({ ios: 'ui-monospace', default: 'monospace' }),
} as const;

type Weight = string | number | undefined;

/** The Jakarta family for a weight (or Fraunces when `serif`). */
export function fontFor(weight: Weight, serif = false): string {
  const n = Number(weight);
  const w = weight === 'bold' || weight === 'heavy' ? 700 : Number.isFinite(n) && n > 0 ? n : 400;
  if (serif) return w >= 700 ? 'Fraunces-Bold' : 'Fraunces-SemiBold';
  if (w >= 800) return 'Jakarta-ExtraBold';
  if (w >= 700) return 'Jakarta-Bold';
  if (w >= 600) return 'Jakarta-SemiBold';
  if (w >= 500) return 'Jakarta-Medium';
  return 'Jakarta-Regular';
}

/** Bravura is a SMuFL music font (SIL OFL) used for all engraving glyphs. */
export const MusicFont = 'Bravura';

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  eight: 32,
  ten: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 84 }) ?? 0;
export const MaxContentWidth = 720;
