import { useColorScheme as useSystemColorScheme } from 'react-native';

import { useProgress } from '@/store/progress';

/** The active color scheme: the user's Appearance choice, or the system's when set to "System". */
export function useColorScheme(): 'light' | 'dark' {
  const system = useSystemColorScheme();
  const preference = useProgress((s) => s.settings.theme);
  if (preference === 'light' || preference === 'dark') return preference;
  return system === 'dark' ? 'dark' : 'light';
}
