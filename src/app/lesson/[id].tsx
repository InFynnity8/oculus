import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { stopAll } from '@/audio';
import { formatDuration, ResultsView } from '@/components/results-view';
import { RichText } from '@/components/rich-text';
import { FeedbackSheet, SessionHeader } from '@/components/session-chrome';
import { Button } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { VisualView } from '@/components/visual';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { findLesson } from '@/curriculum/course';
import type { TeachStep } from '@/curriculum/types';
import { generate } from '@/exercises/generators';
import { type AnswerResult, QuestionView } from '@/exercises/player';
import type { ExerciseSpec, Question } from '@/exercises/types';
import { useTheme } from '@/hooks/use-theme';
import { type AchievementId, completeLesson, getProgress, recordNote, starsFor } from '@/store/progress';

type Card = { key: string; kind: 'teach'; step: TeachStep } | { key: string; kind: 'q'; q: Question; spec: ExerciseSpec; retry: boolean };

function buildCards(lessonId: string): Card[] {
  const lesson = findLesson(lessonId);
  if (!lesson) return [];
  const { naming, britishTerms } = getProgress().settings;
  const ctx = { naming, british: britishTerms };
  const cards: Card[] = [];
  lesson.steps.forEach((step, si) => {
    if (step.kind === 'teach') cards.push({ key: `t${si}`, kind: 'teach', step });
    else for (let i = 0; i < step.count; i++) cards.push({ key: `q${si}-${i}`, kind: 'q', q: generate(step.spec, ctx), spec: step.spec, retry: false });
  });
  return cards;
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const lesson = findLesson(id);
  const [cards, setCards] = useState<Card[]>(() => buildCards(id));
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [stats, setStats] = useState({ answered: 0, correct: 0, combo: 0, bestCombo: 0, xp: 0, notesRead: 0 });
  const [finished, setFinished] = useState<{ unlocked: AchievementId[]; xp: number; ms: number } | null>(null);
  const [started] = useState(() => Date.now());
  const shownAt = useRef(0);

  useEffect(() => {
    shownAt.current = Date.now();
    return () => stopAll();
  }, []);

  if (!lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.background, padding: 24 }}>
        <AppText variant="title">Lesson not found</AppText>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const card = cards[index];

  if (finished) {
    const accuracy = stats.answered ? stats.correct / stats.answered : 1;
    return (
      <ResultsView
        title={accuracy >= 1 ? 'Flawless!' : accuracy >= 0.8 ? 'Lesson complete!' : 'Lesson complete'}
        subtitle={lesson.title}
        stars={starsFor(accuracy)}
        unlocked={finished.unlocked}
        stats={[
          { icon: 'bolt', label: 'XP', value: `+${finished.xp}`, color: t.gold },
          { icon: 'target', label: 'Accuracy', value: `${Math.round(accuracy * 100)}%`, color: t.success },
          { icon: 'timer', label: 'Time', value: formatDuration(finished.ms), color: t.info },
        ]}
        primary={{ label: 'Continue', onPress: () => router.back() }}
        secondary={accuracy < 0.95 ? { label: 'Practise again', onPress: () => router.replace(`/lesson/${id}`) } : undefined}
      />
    );
  }

  const finish = (finalStats = stats) => {
    const ms = Date.now() - started;
    const accuracy = finalStats.answered ? finalStats.correct / finalStats.answered : 1;
    const xp = finalStats.xp + 10 + (accuracy >= 1 && finalStats.answered > 0 ? 5 : 0);
    const isLastOfUnit = lesson.unit.lessons[lesson.unit.lessons.length - 1].id === lesson.id;
    const unlocked = completeLesson(lesson.id, { xp, answered: finalStats.answered, correct: finalStats.correct, notesRead: finalStats.notesRead, ms }, isLastOfUnit ? lesson.unit.badge : undefined);
    setFinished({ unlocked, xp, ms });
  };

  const advance = () => {
    setResult(null);
    shownAt.current = Date.now();
    if (index + 1 >= cards.length) finish(stats);
    else setIndex(index + 1);
  };

  const onAnswer = (r: AnswerResult) => {
    if (card.kind !== 'q') return;
    const q = card.q;
    if (q.noteKey) recordNote(q.noteKey, r.correct, Date.now() - shownAt.current);
    const first = !card.retry;
    const combo = r.correct ? stats.combo + 1 : 0;
    const next = {
      answered: stats.answered + (first ? 1 : 0),
      correct: stats.correct + (first && r.correct ? 1 : 0),
      combo,
      bestCombo: Math.max(stats.bestCombo, combo),
      xp: stats.xp + (r.correct ? (first ? 2 : 1) + (combo >= 5 ? 1 : 0) : 0),
      notesRead: stats.notesRead + (r.correct ? (q.notesRead ?? 0) : 0),
    };
    setStats(next);
    setResult(r);
    if (!r.correct) {
      const { naming, britishTerms } = getProgress().settings;
      setCards([...cards, { key: `${card.key}r${cards.length}`, kind: 'q', q: generate(card.spec, { naming, british: britishTerms }), spec: card.spec, retry: true }]);
    }
  };

  const doneCount = index + (result ? 1 : 0);
  const progress = cards.length ? Math.min(1, doneCount / cards.length) : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }} edges={['top', 'bottom']}>
      <View style={styles.wrap}>
        <SessionHeader progress={progress} combo={stats.combo} onClose={() => router.back()} />
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" scrollEnabled={card.kind === 'teach' || !(card.q.input.type === 'rhythmTap')}>
          <Animated.View key={card.key} entering={FadeInRight.duration(260)} style={{ flex: 1 }}>
            {card.kind === 'teach' ? (
              <View style={{ gap: Spacing.five }} testID="teach-card">
                <AppText variant="overline" color="primary">
                  {lesson.unit.title}
                </AppText>
                <AppText variant="title">{card.step.title}</AppText>
                {card.step.visual && <VisualView visual={card.step.visual} />}
                <RichText text={card.step.body} variant="body" color="text" style={{ fontSize: 16.5, lineHeight: 25 }} />
              </View>
            ) : (
              <>
                {card.retry && (
                  <Animated.View entering={FadeIn}>
                    <AppText variant="overline" color="danger" style={{ marginBottom: 6 }}>
                      Review mistake
                    </AppText>
                  </Animated.View>
                )}
                <QuestionView question={card.q} locked={!!result} onAnswer={onAnswer} />
              </>
            )}
          </Animated.View>
          <View style={{ height: result ? 260 : 0 }} />
        </ScrollView>
        {card.kind === 'teach' && (
          <View style={styles.footer}>
            <Button label={index === 0 ? 'Start lesson' : 'Continue'} onPress={() => advance()} testID="continue" />
          </View>
        )}
      </View>
      {result && card.kind === 'q' && <FeedbackSheet correct={result.correct} explain={card.q.explain} summary={result.summary} onContinue={() => advance()} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  body: { flexGrow: 1, paddingHorizontal: Spacing.five, paddingTop: Spacing.three, paddingBottom: Spacing.six },
  footer: { paddingHorizontal: Spacing.five, paddingBottom: Spacing.four, paddingTop: Spacing.two },
});
