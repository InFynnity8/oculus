import { TabList, type TabListProps, TabSlot, TabTrigger, type TabTriggerSlotProps, Tabs } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { AppText } from '@/components/ui/text';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TABS: { name: string; href: '/' | '/practice' | '/compose' | '/profile'; label: string; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'Learn', icon: 'learn' },
  { name: 'practice', href: '/practice', label: 'Practice', icon: 'practice' },
  { name: 'compose', href: '/compose', label: 'Compose', icon: 'compose' },
  { name: 'profile', href: '/profile', label: 'Profile', icon: 'profile' },
];

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <BottomBar>
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon} label={tab.label} />
            </TabTrigger>
          ))}
        </BottomBar>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName; label: string };

function TabButton({ isFocused, icon, label, ...props }: TabButtonProps) {
  const t = useTheme();
  const color = isFocused ? t.primary : t.textTertiary;
  return (
    <Pressable {...props} testID={`tab-${label.toLowerCase()}`} style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}>
      <View style={[styles.pill, isFocused && { backgroundColor: t.primarySoft }]}>
        <Icon name={icon} size={22} color={color} />
      </View>
      <AppText variant="caption" tint={color} style={{ fontWeight: isFocused ? '700' : '600', fontSize: 12 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

function BottomBar(props: TabListProps) {
  const t = useTheme();
  return (
    <View {...props} style={[styles.bar, { backgroundColor: t.tabBar, borderTopColor: t.border }]}>
      <View style={styles.inner}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: Spacing.two,
    paddingTop: Spacing.two,
  },
  inner: { flexDirection: 'row', maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  pill: { paddingHorizontal: 18, paddingVertical: 4, borderRadius: Radius.pill },
});
