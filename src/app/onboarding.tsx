import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playChord } from '@/audio';
import { LogoMark } from '@/components/logo';
import { Icon, type IconName } from '@/components/ui/icon';
import { Button, Card, IconBadge, ProgressBar } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { type Experience, finishOnboarding } from '@/store/progress';
import { p } from '@/theory/pitch';

const LEVELS: { id: Experience; title: string; detail: string; icon: IconName }[] = [
  { id: 'new', title: 'Brand new', detail: 'I can’t read music yet. Start from the very beginning.', icon: 'sparkles' },
  { id: 'some', title: 'I know the basics', detail: 'I can find some notes and simple rhythms. Unlock units 1–4.', icon: 'music' },
  { id: 'reader', title: 'I read music', detail: 'I read slowly but want fluency, theory and sight-reading. Unlock units 1–7.', icon: 'book' },
];

const GOALS = [
  { xp: 20, title: 'Casual', detail: '5 min / day' },
  { xp: 30, title: 'Regular', detail: '10 min / day' },
  { xp: 50, title: 'Serious', detail: '15 min / day' },
  { xp: 80, title: 'Conservatory', detail: '25 min / day' },
];

export default function Onboarding() {
  const t = useTheme();
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<Experience>('new');
  const [goal, setGoal] = useState(30);

  const finish = () => {
    finishOnboarding(level, goal);
    router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <View style={styles.wrap}>
        {step > 0 && (
          <View style={styles.top}>
            <ProgressBar value={step / 2} height={8} style={{ flex: 1 }} />
          </View>
        )}
        <ScrollView contentContainerStyle={styles.content}>
          {step === 0 && (
            <Animated.View entering={FadeInDown.duration(500)} style={{ alignItems: 'center', gap: Spacing.six, paddingTop: Spacing.ten }}>
              <LogoMark size={132} />
              <View style={{ gap: Spacing.three, alignItems: 'center' }}>
                <AppText variant="display" align="center" style={{ fontSize: 40, lineHeight: 46 }}>
                  Oculus
                </AppText>
                <AppText variant="heading" align="center" color="textSecondary" style={{ fontWeight: '500' }}>
                  Learn to read music like a professional.
                </AppText>
              </View>
              <View style={{ gap: Spacing.four, alignSelf: 'stretch', marginTop: Spacing.four }}>
                {(
                  [
                    ['eye', 'Read notes on every clef — fast'],
                    ['timer', 'Master rhythm with a real metronome'],
                    ['book', 'Sight-read graded music and classical themes'],
                    ['pencil', 'Harmony, songwriting and composition'],
                  ] as [IconName, string][]
                ).map(([icon, text], i) => (
                  <Animated.View key={text} entering={FadeInDown.delay(250 + i * 90)} style={styles.feature}>
                    <IconBadge icon={icon} color={t.primary} bg={t.primarySoft} size={38} />
                    <AppText variant="bodyStrong" style={{ flex: 1 }}>
                      {text}
                    </AppText>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          )}
          {step === 1 && (
            <Animated.View entering={FadeInRight} style={{ gap: Spacing.four }}>
              <AppText variant="title">How well do you read music?</AppText>
              <AppText variant="body" color="textSecondary">
                We’ll place you in the course. You can always revisit earlier units.
              </AppText>
              {LEVELS.map((l) => (
                <Card key={l.id} onPress={() => setLevel(l.id)} style={[styles.option, level === l.id && { borderColor: t.primary, borderWidth: 2 }]} testID={`level-${l.id}`}>
                  <IconBadge icon={l.icon} color={level === l.id ? '#fff' : t.primary} bg={level === l.id ? t.primary : t.primarySoft} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="subheading">{l.title}</AppText>
                    <AppText variant="caption" color="textSecondary">
                      {l.detail}
                    </AppText>
                  </View>
                  {level === l.id && <Icon name="checkCircle" color={t.primary} />}
                </Card>
              ))}
            </Animated.View>
          )}
          {step === 2 && (
            <Animated.View entering={FadeInRight} style={{ gap: Spacing.four }}>
              <AppText variant="title">Set a daily goal</AppText>
              <AppText variant="body" color="textSecondary">
                Short, daily practice beats long, rare sessions — that is how sight-reading really improves.
              </AppText>
              {GOALS.map((g) => (
                <Card key={g.xp} onPress={() => setGoal(g.xp)} style={[styles.option, goal === g.xp && { borderColor: t.primary, borderWidth: 2 }]} testID={`goal-${g.xp}`}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="subheading">{g.title}</AppText>
                    <AppText variant="caption" color="textSecondary">
                      {g.detail}
                    </AppText>
                  </View>
                  <AppText variant="bodyStrong" color={goal === g.xp ? 'primary' : 'textSecondary'}>
                    {g.xp} XP
                  </AppText>
                </Card>
              ))}
            </Animated.View>
          )}
        </ScrollView>
        <View style={styles.footer}>
          <Button
            label={step === 0 ? 'Get started' : step === 1 ? 'Continue' : 'Start learning'}
            onPress={() => {
              if (step === 0) playChord([p('C4'), p('E4'), p('G4'), p('C5')], 70);
              if (step < 2) setStep(step + 1);
              else finish();
            }}
            testID="onboarding-next"
          />
          {step > 0 && <Button label="Back" variant="ghost" onPress={() => setStep(step - 1)} />}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  top: { flexDirection: 'row', paddingHorizontal: Spacing.five, paddingTop: Spacing.three },
  content: { padding: Spacing.six, gap: Spacing.four, flexGrow: 1 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
  option: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
  footer: { padding: Spacing.five, gap: Spacing.one },
});
