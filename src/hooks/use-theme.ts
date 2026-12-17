import { useMemo } from 'react';

import { Accents, Colors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useProgress } from '@/store/progress';

export function useTheme(): ThemeColors {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const accent = useProgress((s) => s.settings.accent);
  return useMemo(() => ({ ...Colors[scheme], ...(Accents[accent] ?? Accents.emerald)[scheme] }), [scheme, accent]);
}

export function useIsDark(): boolean {
  return useColorScheme() === 'dark';
}

/** The accent's deep gradient, for hero cards. */
export function useAccentGradient(): readonly [string, string] {
  const accent = useProgress((s) => s.settings.accent);
  return (Accents[accent] ?? Accents.emerald).gradient;
}

/** A unit's identity colour. The first unit wears the user's accent so the home screen follows it. */
export function useUnitColor(): (unit: { id: string; color: string }) => string {
  const accent = useProgress((s) => s.settings.accent);
  return useMemo(() => {
    const primary = (Accents[accent] ?? Accents.emerald).light.primary;
    return (unit) => (unit.id === 'u1' ? primary : unit.color);
  }, [accent]);
}
