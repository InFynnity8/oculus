import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useProgress } from '@/store/progress';

export default function TabsLayout() {
  const onboarded = useProgress((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/onboarding" />;
  return <AppTabs />;
}
