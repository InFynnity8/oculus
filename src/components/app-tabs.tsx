import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const t = useTheme();
  return (
    <NativeTabs
      backgroundColor={t.tabBar}
      tintColor={t.primary}
      indicatorColor={t.primarySoft}
      iconColor={{ default: t.textTertiary, selected: t.primary }}
      labelStyle={{ default: { color: t.textTertiary }, selected: { color: t.primary } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'graduationcap', selected: 'graduationcap.fill' }} md="school" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="practice">
        <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="metronome.fill" md="timer" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="compose">
        <NativeTabs.Trigger.Label>Compose</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="music.quarternote.3" md="music_note" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
