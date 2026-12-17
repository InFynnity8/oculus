import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AchievementToast } from '@/components/session-chrome';
import { Icon, type IconName } from '@/components/ui/icon';
import { Button } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { AchievementId } from '@/store/progress';

export interface ResultStat {
  icon: IconName;
  label: string;
  value: string;
  color: string;
}

export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

export function ResultsView({
  title,
  subtitle,
  stars,
  stats,
  unlocked = [],
  primary,
  secondary,
}: {
  title: string;
  subtitle?: string;
  stars?: number;
  stats: ResultStat[];
  unlocked?: AchievementId[];
  primary: { label: string; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
}) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }} testID="results">
      <ScrollView contentContainerStyle={styles.content}>
        {stars !== undefined && (
          <View style={styles.stars}>
            {[0, 1, 2].map((i) => (
              <Animated.View key={i} entering={ZoomIn.delay(200 + i * 220).springify()} style={{ marginTop: i === 1 ? 0 : 22 }}>
                <Icon name={i < stars ? 'star' : 'starEmpty'} size={i === 1 ? 72 : 56} color={i < stars ? t.gold : t.border} />
              </Animated.View>
            ))}
          </View>
        )}
        <Animated.View entering={FadeInDown.delay(150)} style={{ gap: 6, alignItems: 'center' }}>
          <AppText variant="display" align="center">
            {title}
          </AppText>
          {subtitle && (
            <AppText variant="body" color="textSecondary" align="center">
              {subtitle}
            </AppText>
          )}
        </Animated.View>
        <View style={styles.grid}>
          {stats.map((s, i) => (
            <Animated.View key={s.label} entering={FadeInDown.delay(300 + i * 90)} style={[styles.stat, { borderColor: s.color, backgroundColor: t.surface }]}>
              <View style={[styles.statHead, { backgroundColor: s.color }]}>
                <AppText variant="overline" tint="#fff">
                  {s.label}
                </AppText>
              </View>
              <View style={styles.statBody}>
                <Icon name={s.icon} size={20} color={s.color} />
                <AppText variant="number" tint={s.color}>
                  {s.value}
                </AppText>
              </View>
            </Animated.View>
          ))}
        </View>
        <AchievementToast ids={unlocked} />
      </ScrollView>
      <View style={styles.footer}>
        <Button label={primary.label} onPress={primary.onPress} testID="results-continue" />
        {secondary && <Button label={secondary.label} variant="ghost" onPress={secondary.onPress} testID="results-secondary" />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.six, gap: Spacing.six, alignItems: 'stretch', maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center', paddingTop: Spacing.ten },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.two },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three, justifyContent: 'center' },
  stat: { flexBasis: '30%', flexGrow: 1, borderWidth: 2, borderRadius: Radius.lg, overflow: 'hidden' },
  statHead: { paddingVertical: 4, alignItems: 'center' },
  statBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  footer: { padding: Spacing.five, gap: Spacing.two, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
});
