import { Pressable, StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import Animated, { Easing, FadeInDown, SlideInDown, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RichText } from '@/components/rich-text';
import { Icon } from '@/components/ui/icon';
import { Button, Chip, ProgressBar } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { ACHIEVEMENTS, type AchievementId } from '@/store/progress';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function SessionHeader({ progress, onClose, combo, right }: { progress: number; onClose: () => void; combo?: number; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.header}>
      <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close" testID="session-close">
        <Icon name="xmark" size={22} color={t.textSecondary} />
      </Pressable>
      <ProgressBar value={progress} style={{ flex: 1 }} height={10} color={t.primary} />
      {right}
      {!!combo && combo >= 3 && (
        <Animated.View entering={ZoomIn} key={combo}>
          <Chip icon="bolt" label={`${combo}`} color={t.gold} bg={t.goldSoft} />
        </Animated.View>
      )}
    </View>
  );
}

const PRAISE = ['Excellent!', 'Nicely done!', 'Spot on!', 'Bravo!', 'Perfect!', 'Great reading!'];

export function FeedbackSheet({ correct, explain, summary, onContinue }: { correct: boolean; explain?: string; summary?: string; onContinue: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const color = correct ? t.success : t.danger;
  const praise = PRAISE[(explain?.length ?? 0) % PRAISE.length];
  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      style={[styles.sheet, { backgroundColor: correct ? t.successSoft : t.dangerSoft, paddingBottom: insets.bottom + Spacing.four }]}
      testID={correct ? 'feedback-correct' : 'feedback-wrong'}>
      <View style={styles.sheetTitle}>
        <Icon name={correct ? 'checkCircle' : 'xCircle'} size={26} color={color} />
        <AppText variant="heading" tint={color}>
          {correct ? praise : 'Not quite'}
        </AppText>
      </View>
      {!!summary && (
        <AppText variant="bodyStrong" tint={color}>
          {summary}
        </AppText>
      )}
      {!correct && !!explain && <RichText text={explain} variant="body" color="text" />}
      <Button label="Continue" variant={correct ? 'success' : 'danger'} onPress={onContinue} testID="continue" />
    </Animated.View>
  );
}

export function AchievementToast({ ids }: { ids: AchievementId[] }) {
  const t = useTheme();
  if (!ids.length) return null;
  return (
    <View style={{ gap: Spacing.two }}>
      {ids.map((id, i) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        if (!a) return null;
        return (
          <Animated.View key={id} entering={FadeInDown.delay(400 + i * 150)} style={[styles.toast, { backgroundColor: t.goldSoft, borderColor: t.gold }]}>
            <Icon name="trophy" size={22} color={t.gold} />
            <View style={{ flex: 1 }}>
              <AppText variant="overline" tint={t.gold}>
                Achievement unlocked
              </AppText>
              <AppText variant="bodyStrong">{a.title}</AppText>
              <AppText variant="caption" color="textSecondary">
                {a.detail}
              </AppText>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four, paddingHorizontal: Spacing.five, paddingVertical: Spacing.three },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
    gap: Spacing.three,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  sheetTitle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  toast: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.four, borderRadius: Radius.lg, borderWidth: 1 },
});

/**
 * Reserves room under the question for the feedback sheet. It grows smoothly
 * (in step with the sheet sliding up) so answer buttons glide out of the way
 * instead of jumping.
 */
export function SheetSpacer({ open, height = 260 }: { open: boolean; height?: number }) {
  const h = useSharedValue(open ? height : 0);
  useEffect(() => {
    h.set(withTiming(open ? height : 0, { duration: open ? 280 : 0, easing: Easing.out(Easing.cubic) }));
  }, [open, height, h]);
  const style = useAnimatedStyle(() => ({ height: h.get() }));
  return <Animated.View style={style} />;
}
