import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { haptic } from '@/components/ui/feedback';
import { Icon } from '@/components/ui/icon';
import { Button, Card, Chip, GradientCard, IconBadge, ProgressBar, Ring, Stars } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { COURSE, isLessonUnlocked, nextLesson, unitProgress } from '@/curriculum/course';
import type { Unit } from '@/curriculum/types';
import { useTheme, useUnitColor } from '@/hooks/use-theme';
import { liveStreak, type ProgressState, todayXp, useProgress } from '@/store/progress';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function LearnScreen() {
  const t = useTheme();
  const lessons = useProgress((s) => s.lessons);
  const experience = useProgress((s) => s.experience);
  const streak = useProgress(liveStreak);
  const xp = useProgress((s) => s.xp);
  const today = useProgress(todayXp);
  const goal = useProgress((s) => s.settings.dailyGoal);
  const next = nextLesson(lessons, experience);
  const goalMet = today >= goal;
  const unitColor = useUnitColor();
  const [scrolled, setScrolled] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }} edges={['top']}>
      {/* Sticky header: stays pinned while the course scrolls beneath it. */}
      <View style={[styles.headerBar, { backgroundColor: t.background, borderBottomColor: scrolled ? t.border : 'transparent' }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" color="textSecondary">
              {greeting()}
            </AppText>
            <AppText variant="title">Your course</AppText>
          </View>
          <Chip icon="flame" label={`${streak}`} color={streak > 0 ? t.flame : t.textTertiary} bg={streak > 0 ? t.goldSoft : t.surfaceAlt} testID="streak-chip" />
          <Chip icon="bolt" label={`${xp}`} color={t.primary} bg={t.primarySoft} testID="xp-chip" />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        testID="learn-screen"
        scrollEventThrottle={32}
        onScroll={(e) => {
          const s = e.nativeEvent.contentOffset.y > 4;
          if (s !== scrolled) setScrolled(s);
        }}>
        <Card style={styles.goal}>
          <Ring value={today / goal} size={64} stroke={7} color={goalMet ? t.success : t.gold}>
            <Icon name={goalMet ? 'check' : 'target'} size={24} color={goalMet ? t.success : t.gold} />
          </Ring>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="subheading">{goalMet ? 'Daily goal reached!' : 'Daily goal'}</AppText>
            <AppText variant="caption" color="textSecondary">
              {Math.min(today, goal)} / {goal} XP today{goalMet ? ' — keep the streak alive tomorrow.' : ''}
            </AppText>
          </View>
        </Card>

        <Animated.View entering={FadeInDown.duration(400)}>
          <GradientCard colors={[unitColor(next.unit), shade(unitColor(next.unit))]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.two }}>
              <View style={styles.gradeChip}>
                <AppText variant="overline" tint="#fff">
                  {next.unit.grade}
                </AppText>
              </View>
              <AppText variant="caption" tint="rgba(255,255,255,0.85)" numberOfLines={1} style={{ flex: 1 }}>
                {next.unit.title}
              </AppText>
            </View>
            <AppText variant="title" tint="#fff">
              {next.title}
            </AppText>
            <AppText variant="body" tint="rgba(255,255,255,0.85)" style={{ marginTop: 2, marginBottom: Spacing.five }}>
              {next.summary}
            </AppText>
            <Button label={lessons[next.id] ? 'Practise again' : 'Start lesson'} icon="play" variant="secondary" onPress={() => router.push(`/lesson/${next.id}`)} testID="continue-lesson" />
          </GradientCard>
        </Animated.View>

        {COURSE.map((unit, ui) => (
          <UnitSection key={unit.id} unit={unit} index={ui} lessons={lessons} experience={experience} nextId={next.id} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function UnitSection({ unit, index, lessons, experience, nextId }: { unit: Unit; index: number; lessons: ProgressState['lessons']; experience: ProgressState['experience']; nextId: string }) {
  const t = useTheme();
  const prog = unitProgress(unit, lessons);
  const unitOpen = isLessonUnlocked(unit.lessons[0].id, lessons, experience);
  const base = useUnitColor()(unit);
  return (
    <View style={{ gap: Spacing.five, marginTop: Spacing.four }} testID={`unit-${unit.id}`}>
      <Card style={[styles.unitCard, !unitOpen && { opacity: 0.6 }]}>
        <IconBadge icon={unit.icon} color="#fff" bg={base} size={48} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <AppText variant="overline" tint={unit.color === '#14162B' ? t.textSecondary : base}>
              Unit {index + 1} · {unit.grade}
            </AppText>
          </View>
          <AppText variant="heading">{unit.title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {unit.description}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: 6 }}>
            <ProgressBar value={prog} color={unit.color === '#14162B' ? t.text : base} style={{ flex: 1 }} height={6} />
            <AppText variant="caption" color="textSecondary">
              {Math.round(prog * unit.lessons.length)}/{unit.lessons.length}
            </AppText>
          </View>
        </View>
      </Card>
      <View style={{ alignItems: 'center', gap: Spacing.four }}>
        {unit.lessons.map((lesson, i) => {
          const done = lessons[lesson.id];
          const unlocked = isLessonUnlocked(lesson.id, lessons, experience);
          const current = lesson.id === nextId;
          const offset = Math.sin(i * 1.1 + index) * 72;
          const color = unit.color === '#14162B' ? t.text : base;
          return (
            <View key={lesson.id} style={{ transform: [{ translateX: offset }], alignItems: 'center', width: 150 }}>
              <Pressable
                testID={`lesson-${lesson.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${lesson.title}${unlocked ? '' : ', locked'}`}
                onPress={() => {
                  if (!unlocked) return haptic.error();
                  haptic.tap();
                  router.push(`/lesson/${lesson.id}`);
                }}
                style={({ pressed }) => [
                  styles.node,
                  {
                    backgroundColor: done ? color : unlocked ? t.surface : t.surfaceAlt,
                    borderColor: unlocked ? color : t.border,
                    borderBottomWidth: pressed ? 3 : 6,
                    transform: [{ translateY: pressed ? 3 : 0 }],
                  },
                  current && { borderWidth: 3, borderBottomWidth: pressed ? 3 : 7 },
                ]}>
                <Icon name={done ? 'check' : unlocked ? (current ? 'play' : 'music') : 'lock'} size={28} color={done ? '#fff' : unlocked ? color : t.textTertiary} />
              </Pressable>
              {current && !done && (
                <View style={[styles.startTag, { backgroundColor: color }]}>
                  <AppText variant="overline" tint="#fff">
                    Start
                  </AppText>
                </View>
              )}
              <AppText variant="caption" align="center" color={unlocked ? 'text' : 'textTertiary'} style={{ fontWeight: '700', marginTop: 6 }} numberOfLines={2}>
                {lesson.title}
              </AppText>
              {done && <Stars count={done.stars} size={12} />}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Darker companion color for gradients. */
function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.62));
  const r = f(n >> 16);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.five, paddingTop: Spacing.three, gap: Spacing.four, paddingBottom: BottomTabInset + 60, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  headerBar: { borderBottomWidth: StyleSheet.hairlineWidth, zIndex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.five, paddingTop: Spacing.three, paddingBottom: Spacing.three, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  goal: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
  gradeChip: { backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.pill },
  unitCard: { flexDirection: 'row', gap: Spacing.four, alignItems: 'flex-start' },
  node: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  startTag: { position: 'absolute', top: -14, paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.pill },
});
