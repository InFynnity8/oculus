import '@/global.css';

import { Platform } from 'react-native';

/**
 * Oculus design tokens.
 *
 * The palette is built around "ink & ivory": score paper is always ivory with
 * black engraving (like a real printed edition), while the chrome around it
 * adapts to light/dark mode. Violet is the brand/action color, gold is reward.
 */
export const Colors = {
  light: {
    background: '#F6F4EF',
    surface: '#FFFFFF',
    surfaceAlt: '#EEEBE3',
    border: '#E2DED3',
    text: '#14162B',
    textSecondary: '#5E6378',
    textTertiary: '#8D91A3',
    primary: '#5B3DF5',
    primarySoft: '#ECE8FF',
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
    shadow: 'rgba(20, 22, 43, 0.08)',
  },
  dark: {
    background: '#0B0D17',
    surface: '#151826',
    surfaceAlt: '#1E2235',
    border: '#272B40',
    text: '#F4F1EA',
    textSecondary: '#A3A8BC',
    textTertiary: '#6E7389',
    primary: '#8B6CFF',
    primarySoft: '#251E4A',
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
    tabBar: '#11131F',
    shadow: 'rgba(0, 0, 0, 0.4)',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };
export type ThemeColor = keyof ThemeColors;

/** Engraving colors: always ink on paper, independent of color scheme. */
export const Paper = {
  background: '#FFFDF7',
  ink: '#16161D',
  staff: '#3A3A44',
  faint: '#B9B5A8',
  active: '#5B3DF5',
  correct: '#159E63',
  wrong: '#E0384B',
  ghost: '#9A97A8',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});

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
