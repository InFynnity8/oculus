import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { stopAll } from '@/audio';
import { formatDuration, ResultsView } from '@/components/results-view';
import { FeedbackSheet, SessionHeader } from '@/components/session-chrome';
import { Icon } from '@/components/ui/icon';
import { Button, Card, Chip, IconBadge, SegmentedControl } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { generate } from '@/exercises/generators';
import { type AnswerResult, QuestionView } from '@/exercises/player';
import type { ExerciseSpec, Question } from '@/exercises/types';
import { useTheme } from '@/hooks/use-theme';
import { type AchievementId, completeTrainer, getProgress, recordNote, useProgress } from '@/store/progress';
import { pick } from '@/theory/random';
import { findTrainer, type TrainerDef, workoutSpecs } from '@/trainers/trainers';

const SPRINT_MS = 60000;

const WORKOUT: TrainerDef = {
  id: 'workout',
  title: 'Daily Workout',
  subtitle: 'A personalised mix built from your weakest notes and skills',
  icon: 'target',
  color: '#0E8A5C',
  modes: ['set'],
  setSize: 12,
  options: [],
  specs: () => workoutSpecs(getProgress()),
};

export default function TrainerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const def = id === 'workout' ? WORKOUT : findTrainer(id);
  const [config, setConfig] = useState<{ options: Record<string, string>; mode: 'sprint' | 'set' } | null>(id === 'workout' ? { options: {}, mode: 'set' } : null);
  useEffect(() => () => stopAll(), []);
  if (!def) return null;
  if (!config) return <TrainerSetup def={def} onStart={(options, mode) => setConfig({ options, mode })} />;
  return <TrainerRun key={JSON.stringify(config)} def={def} options={config.options} mode={config.mode} onRestart={() => setConfig(id === 'workout' ? { ...config } : null)} />;
}

function TrainerSetup({ def, onStart }: { def: TrainerDef; onStart: (o: Record<string, string>, mode: 'sprint' | 'set') => void }) {
  const t = useTheme();
  const record = useProgress((s) => s.trainers[def.id]);
  const [options, setOptions] = useState<Record<string, string>>(() => Object.fromEntries(def.options.map((o) => [o.key, o.default])));
  const [mode, setMode] = useState<'sprint' | 'set'>(def.modes[0]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <View style={styles.wrap}>
        <View style={styles.setupHeader}>
          <Button label="Back" icon="chevronLeft" variant="ghost" size="md" onPress={() => router.back()} testID="trainer-back" />
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.five, gap: Spacing.five }}>
          <View style={{ flexDirection: 'row', gap: Spacing.four, alignItems: 'center' }}>
            <IconBadge icon={def.icon} color="#fff" bg={def.color} size={60} />
            <View style={{ flex: 1 }}>
              <AppText variant="title">{def.title}</AppText>
              <AppText variant="body" color="textSecondary">
                {def.subtitle}
              </AppText>
            </View>
          </View>
          {record && (
            <View style={{ flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' }}>
              <Chip icon="trophy" label={`Best ${record.bestScore}`} color={t.gold} bg={t.goldSoft} />
              <Chip icon="target" label={`${Math.round(record.bestAccuracy * 100)}% best accuracy`} color={t.success} bg={t.successSoft} />
              {record.bestRate > 0 && <Chip icon="bolt" label={`${record.bestRate}/min`} color={t.primary} bg={t.primarySoft} />}
            </View>
          )}
          {def.options.map((o) => (
            <View key={o.key} style={{ gap: Spacing.two }}>
              <AppText variant="overline" color="textSecondary">
                {o.label}
              </AppText>
              <SegmentedControl options={o.choices} value={options[o.key]} onChange={(v) => setOptions({ ...options, [o.key]: v })} testIDPrefix={`opt-${o.key}`} />
            </View>
          ))}
          {def.modes.length > 1 && (
            <View style={{ gap: Spacing.two }}>
              <AppText variant="overline" color="textSecondary">
                Mode
              </AppText>
              <View style={{ flexDirection: 'row', gap: Spacing.three }}>
                {def.modes.map((m) => (
                  <Card key={m} onPress={() => setMode(m)} style={[{ flex: 1, gap: 6 }, mode === m && { borderColor: t.primary, borderWidth: 2 }]} testID={`mode-${m}`}>
                    <Icon name={m === 'sprint' ? 'timer' : 'target'} size={22} color={mode === m ? t.primary : t.textSecondary} />
                    <AppText variant="bodyStrong">{m === 'sprint' ? '60-second sprint' : `${def.setSize} questions`}</AppText>
                    <AppText variant="caption" color="textSecondary">
                      {m === 'sprint' ? 'Race the clock. Score = correct answers.' : 'Steady practice with explanations.'}
                    </AppText>
                  </Card>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
        <View style={{ padding: Spacing.five }}>
          <Button label="Start" icon="play" onPress={() => onStart(options, mode)} testID="trainer-start" />
        </View>
      </View>
    </SafeAreaView>
  );
}

function TrainerRun({ def, options, mode, onRestart }: { def: TrainerDef; options: Record<string, string>; mode: 'sprint' | 'set'; onRestart: () => void }) {
  const t = useTheme();
  const [specs] = useState<ExerciseSpec[]>(() => def.specs(options));
  const makeQ = (n: number): { q: Question; spec: ExerciseSpec } => {
    const { naming, britishTerms } = getProgress().settings;
    const spec = def.id === 'workout' ? specs[n % specs.length] : pick(specs);
    return { q: generate(spec, { naming, british: britishTerms }), spec };
  };
  const [current, setCurrent] = useState(() => makeQ(0));
  const [n, setN] = useState(0);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [stats, setStats] = useState({ answered: 0, correct: 0, combo: 0, notesRead: 0 });
  const [remaining, setRemaining] = useState(SPRINT_MS);
  const [done, setDone] = useState<{ unlocked: AchievementId[]; newBest: boolean; ms: number; xp: number; rate: number } | null>(null);
  const [started] = useState(() => Date.now());
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  const statsRef = useRef(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const finish = (s = statsRef.current) => {
    if (done) return;
    const ms = Date.now() - started;
    const rate = mode === 'sprint' ? s.correct : Math.round((s.correct / Math.max(1, ms)) * 60000);
    const xp = s.correct + (mode === 'sprint' ? 5 : 5);
    const r = completeTrainer(def.id, { xp, answered: s.answered, correct: s.correct, notesRead: s.notesRead, ms, score: s.correct, rate: mode === 'sprint' ? rate : 0 });
    setDone({ ...r, ms, xp, rate });
  };

  useEffect(() => {
    if (mode !== 'sprint' || done) return;
    const iv = setInterval(() => {
      const left = SPRINT_MS - (Date.now() - started);
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        clearInterval(iv);
        finish();
      }
    }, 200);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, done]);

  if (done) {
    const acc = stats.answered ? stats.correct / stats.answered : 0;
    return (
      <ResultsView
        title={done.newBest ? 'New personal best!' : 'Session complete'}
        subtitle={def.title}
        unlocked={done.unlocked}
        stats={[
          { icon: 'checkCircle', label: 'Correct', value: `${stats.correct}`, color: t.success },
          { icon: 'target', label: 'Accuracy', value: `${Math.round(acc * 100)}%`, color: t.info },
          mode === 'sprint' ? { icon: 'bolt', label: 'Per min', value: `${done.rate}`, color: t.primary } : { icon: 'timer', label: 'Time', value: formatDuration(done.ms), color: t.primary },
          { icon: 'sparkles', label: 'XP', value: `+${done.xp}`, color: t.gold },
        ]}
        primary={{ label: 'Done', onPress: () => router.back() }}
        secondary={{ label: 'Go again', onPress: onRestart }}
      />
    );
  }

  const next = () => {
    const nn = n + 1;
    if (mode === 'set' && nn >= def.setSize) return finish();
    setN(nn);
    setResult(null);
    setCurrent(makeQ(nn));
    shownAt.current = Date.now();
  };

  const onAnswer = (r: AnswerResult) => {
    if (current.q.noteKey) recordNote(current.q.noteKey, r.correct, Date.now() - shownAt.current);
    const s = {
      answered: stats.answered + 1,
      correct: stats.correct + (r.correct ? 1 : 0),
      combo: r.correct ? stats.combo + 1 : 0,
      notesRead: stats.notesRead + (r.correct ? (current.q.notesRead ?? 0) : 0),
    };
    setStats(s);
    setResult(r);
    const quick = mode === 'sprint' && current.q.input.type !== 'rhythmTap' && current.q.input.type !== 'sequence';
    if (quick) setTimeout(next, r.correct ? 280 : 1100);
  };

  const quickMode = mode === 'sprint' && current.q.input.type !== 'rhythmTap' && current.q.input.type !== 'sequence';
  const progress = mode === 'sprint' ? 1 - remaining / SPRINT_MS : (n + (result ? 1 : 0)) / def.setSize;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <View style={styles.wrap}>
        <SessionHeader
          progress={progress}
          combo={stats.combo}
          onClose={() => router.back()}
          right={
            mode === 'sprint' ? (
              <AppText variant="number" style={{ fontSize: 18, minWidth: 34, textAlign: 'right' }} testID="sprint-timer">
                {Math.ceil(remaining / 1000)}
              </AppText>
            ) : (
              <AppText variant="caption" color="textSecondary" style={{ fontWeight: '700' }}>
                {Math.min(n + 1, def.setSize)}/{def.setSize}
              </AppText>
            )
          }
        />
        {mode === 'sprint' && (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Spacing.two }}>
            <Chip icon="checkCircle" label={`${stats.correct}`} color={t.success} bg={t.successSoft} testID="sprint-score" />
          </View>
        )}
        <ScrollView contentContainerStyle={styles.body}>
          <Animated.View key={current.q.id} entering={FadeInRight.duration(quickMode ? 120 : 240)} style={{ flex: 1 }}>
            <QuestionView question={current.q} locked={!!result} onAnswer={onAnswer} fast={quickMode} />
          </Animated.View>
          <View style={{ height: result && !quickMode ? 260 : 0 }} />
        </ScrollView>
      </View>
      {result && !quickMode && <FeedbackSheet correct={result.correct} explain={current.q.explain} summary={result.summary} onContinue={next} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  setupHeader: { paddingHorizontal: Spacing.two, paddingTop: Spacing.two, alignItems: 'flex-start' },
  body: { flexGrow: 1, paddingHorizontal: Spacing.five, paddingTop: Spacing.three, paddingBottom: Spacing.six },
});
