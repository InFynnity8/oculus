import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Button, Card, Chip, GradientCard, IconBadge, SectionHeader } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { REPERTOIRE } from '@/curriculum/repertoire';
import { useAccentGradient, useTheme } from '@/hooks/use-theme';
import { useProgress } from '@/store/progress';
import { keyName } from '@/theory/harmony';
import { TRAINERS } from '@/trainers/trainers';

export default function PracticeScreen() {
  const t = useTheme();
  const gradient = useAccentGradient();
  const trainers = useProgress((s) => s.trainers);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} testID="practice-screen">
        <AppText variant="title">Practice</AppText>
        <AppText variant="body" color="textSecondary" style={{ marginTop: -8 }}>
          Endless, adaptive drills — the daily scales of music reading.
        </AppText>

        <Animated.View entering={FadeInDown.duration(400)}>
          <GradientCard colors={[gradient[0], gradient[1]]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, marginBottom: Spacing.three }}>
              <Icon name="target" color="#FFD877" size={26} />
              <AppText variant="overline" tint="#FFD877">
                Daily workout
              </AppText>
            </View>
            <AppText variant="title" tint="#fff">
              12 questions, built for you
            </AppText>
            <AppText variant="body" tint="rgba(255,255,255,0.85)" style={{ marginVertical: Spacing.three }}>
              Targets your slowest and least accurate notes, plus rhythm, intervals, keys and a short sight-reading.
            </AppText>
            <Button label="Start workout" icon="play" variant="gold" onPress={() => router.push('/trainer/workout')} testID="start-workout" />
          </GradientCard>
        </Animated.View>

        <SectionHeader title="Trainers" />
        <View style={styles.grid}>
          {TRAINERS.map((tr, i) => {
            const rec = trainers[tr.id];
            return (
              <Animated.View key={tr.id} entering={FadeInDown.delay(80 + i * 40)} style={styles.cell}>
                <Card onPress={() => router.push(`/trainer/${tr.id}`)} style={styles.trainer} testID={`trainer-${tr.id}`} accessibilityLabel={tr.title}>
                  <IconBadge icon={tr.icon} color="#fff" bg={tr.color} size={42} />
                  <AppText variant="subheading" numberOfLines={1}>
                    {tr.title}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" numberOfLines={2} style={{ minHeight: 36 }}>
                    {tr.subtitle}
                  </AppText>
                  {rec ? (
                    <AppText variant="caption" color="gold" style={{ fontWeight: '800' }}>
                      Best {rec.bestScore}
                      {rec.bestRate ? ` · ${rec.bestRate}/min` : ''}
                    </AppText>
                  ) : (
                    <AppText variant="caption" color="textTertiary" style={{ fontWeight: '700' }}>
                      Not tried yet
                    </AppText>
                  )}
                </Card>
              </Animated.View>
            );
          })}
        </View>

        <SectionHeader title="Repertoire" />
        <AppText variant="caption" color="textSecondary" style={{ marginTop: -8 }}>
          Sight-read real music by the great composers. The score waits for you, note by note.
        </AppText>
        {REPERTOIRE.map((piece) => (
          <Card key={piece.id} onPress={() => router.push(`/piece/${piece.id}`)} style={styles.piece} testID={`piece-${piece.id}`} accessibilityLabel={piece.title}>
            <IconBadge icon="musicList" color={t.gold} bg={t.goldSoft} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="subheading">{piece.title}</AppText>
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                {piece.composer}
              </AppText>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                <Chip label={piece.grade} color={t.primary} bg={t.primarySoft} />
                <Chip label={keyName(piece.keyFifths)} color={t.textSecondary} bg={t.surfaceAlt} />
              </View>
            </View>
            <Icon name="chevronRight" size={18} color={t.textTertiary} />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.five, gap: Spacing.four, paddingBottom: BottomTabInset + 60, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  cell: { flexBasis: '47%', flexGrow: 1 },
  trainer: { gap: 6 },
  piece: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
});
