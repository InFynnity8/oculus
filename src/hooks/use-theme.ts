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
