import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { stopAll } from '@/audio';
import { ResultsView } from '@/components/results-view';
import { Button, Chip } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { pieceNotes, REPERTOIRE } from '@/curriculum/repertoire';
import { rangeFor } from '@/exercises/generators';
import { type AnswerResult, QuestionView } from '@/exercises/player';
import type { Question } from '@/exercises/types';
import { useTheme } from '@/hooks/use-theme';
import { type AchievementId, completeTrainer } from '@/store/progress';
import { keyName } from '@/theory/harmony';
import { midi } from '@/theory/pitch';

export default function PieceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const piece = REPERTOIRE.find((x) => x.id === id);
  const [started] = useState(() => Date.now());
  const [result, setResult] = useState<(AnswerResult & { unlocked: AchievementId[] }) | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => () => stopAll(), []);
  if (!piece) return null;

  const notes = pieceNotes(piece);
  const [low, high] = rangeFor(notes.flatMap((n) => n.pitches.map(midi)), 10);
  const question: Question = {
    id: `${piece.id}-${attempt}`,
    prompt: piece.title,
    input: { type: 'sequence', spec: { clef: piece.clef, keyFifths: piece.keyFifths, time: piece.time, notes, finalBar: true }, low, high, bpm: piece.bpm },
  };

  if (result) {
    const pct = Math.round((result.score ?? 0) * 100);
    return (
      <ResultsView
        title={pct >= 95 ? 'Concert ready!' : pct >= 70 ? 'Well played!' : 'Keep practising'}
        subtitle={`${piece.title} · ${piece.composer}`}
        stars={pct >= 95 ? 3 : pct >= 80 ? 2 : 1}
        unlocked={result.unlocked}
        stats={[
          { icon: 'target', label: 'First-try', value: `${pct}%`, color: t.success },
          { icon: 'music', label: 'Notes', value: `${notes.filter((n) => n.pitches.length).length}`, color: t.info },
        ]}
        primary={{ label: 'Done', onPress: () => router.back() }}
        secondary={{ label: 'Play again', onPress: () => (setResult(null), setAttempt(attempt + 1)) }}
      />
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <View style={styles.wrap}>
        <View style={{ paddingHorizontal: Spacing.two, alignItems: 'flex-start' }}>
          <Button label="Repertoire" icon="chevronLeft" variant="ghost" size="md" onPress={() => router.back()} />
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.five, gap: Spacing.three, flexGrow: 1 }}>
          <AppText variant="overline" color="gold">
            {piece.composer}
          </AppText>
          <View style={{ flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' }}>
            <Chip label={piece.grade} color={t.primary} bg={t.primarySoft} />
            <Chip label={keyName(piece.keyFifths)} color={t.textSecondary} bg={t.surfaceAlt} />
            <Chip label={`${piece.time.beats}/${piece.time.unit}`} color={t.textSecondary} bg={t.surfaceAlt} />
          </View>
          <AppText variant="body" color="textSecondary">
            {piece.detail}
          </AppText>
          <QuestionView
            key={question.id}
            question={question}
            locked={false}
            onAnswer={(r) => {
              const ms = Date.now() - started;
              const total = notes.filter((n) => n.pitches.length).length;
              const correct = Math.round((r.score ?? 0) * total);
              const { unlocked } = completeTrainer('repertoire', { xp: 5 + correct, answered: total, correct, notesRead: correct, ms, score: Math.round((r.score ?? 0) * 100), rate: 0 });
              setResult({ ...r, unlocked });
            }}
          />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
});
