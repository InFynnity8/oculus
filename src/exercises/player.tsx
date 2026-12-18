/**
 * Renders any generated Question and reports the learner's answer.
 */
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { click, playMidi } from '@/audio';
import { type KeyMark, PianoKeyboard } from '@/components/piano-keyboard';
import { haptic } from '@/components/ui/feedback';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { PaperCard, PlayButton, playCue, usePlayback, VisualView } from '@/components/visual';
import { Paper, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MultiScore } from '@/notation/MultiScore';
import { Score } from '@/notation/Score';
import { midi, pitchAtPosition } from '@/theory/pitch';
import { isRest, measureBeats, type NoteState, onsets, totalBeats } from '@/theory/rhythm';
import { useProgress } from '@/store/progress';

import type { Question, QuestionInput } from './types';

/** react-native-web drops onPressIn for clicks shorter than its 50 ms press delay. */
const instantPress = Platform.OS === 'web' ? ({ delayPressIn: 0 } as object) : {};

export interface AnswerResult {
  correct: boolean;
  /** 0–1 for graded inputs (rhythm, sight-reading). */
  score?: number;
  summary?: string;
}

const E2E = process.env.EXPO_PUBLIC_E2E === '1';

/** Wall clock for event-time scheduling (only ever called from handlers/timers). */
const clock = () => Date.now();

function e2eAnswer(input: QuestionInput): string {
  switch (input.type) {
    case 'choices':
      return input.answer;
    case 'keyboard':
      return String(input.answer[0]);
    case 'staffTap':
      return String(input.answerPos);
    case 'sequence':
      return input.spec.notes.filter((n) => !isRest(n)).map((n) => midi(n.pitches[0])).join(',');
    default:
      return '';
  }
}

export function QuestionView({ question, onAnswer, locked, fast }: { question: Question; onAnswer: (r: AnswerResult) => void; locked: boolean; fast?: boolean }) {
  const t = useTheme();
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  useEffect(() => {
    if (question.audio && question.autoPlay) {
      const cancel = playCue(question.audio);
      return cancel;
    }
  }, [question]);

  const answer = (r: AnswerResult) => {
    if (r.correct) haptic.success();
    else {
      haptic.error();
      shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 }), withTiming(-5, { duration: 50 }), withTiming(0, { duration: 50 })));
    }
    onAnswer(r);
  };

  const input = question.input;
  const big = input.type === 'rhythmTap' || input.type === 'sequence';

  return (
    <View style={styles.question} testID="question">
      {E2E && (
        <Text testID="e2e-answer" style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}>
          {e2eAnswer(input)}
        </Text>
      )}
      <AppText variant="title" style={styles.prompt} testID="question-prompt">
        {question.prompt}
      </AppText>
      <Animated.View style={[{ gap: Spacing.four }, shakeStyle]}>
        {question.visual && <VisualView visual={question.visual} />}
        {question.audio && !question.visual && (
          <View style={[styles.ear, { backgroundColor: t.primarySoft }]}>
            <Icon name="ear" size={40} color={t.primary} />
            <Button label="Play again" icon="speaker" variant="secondary" size="md" onPress={() => playCue(question.audio!)} testID="replay" />
          </View>
        )}
        {question.audio && question.visual && !big && (
          <View style={{ alignItems: 'flex-start' }}>
            <Button label="Hear it" icon="speaker" variant="secondary" size="md" onPress={() => playCue(question.audio!)} />
          </View>
        )}
      </Animated.View>
      <View style={[styles.inputArea, big && { marginTop: 0 }]}>
        {input.type === 'choices' && <ChoiceInput key={question.id} input={input} locked={locked} onAnswer={answer} />}
        {input.type === 'keyboard' && <KeyboardAnswer key={question.id} input={input} locked={locked} onAnswer={answer} />}
        {input.type === 'staffTap' && <StaffTapAnswer key={question.id} input={input} locked={locked} onAnswer={answer} />}
        {input.type === 'rhythmTap' && <RhythmTapAnswer key={question.id} input={input} locked={locked} onAnswer={answer} />}
        {input.type === 'sequence' && <SequenceAnswer key={question.id} input={input} locked={locked} onAnswer={answer} fast={fast} />}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------- choices

function ChoiceInput({ input, locked, onAnswer }: { input: Extract<QuestionInput, { type: 'choices' }>; locked: boolean; onAnswer: (r: AnswerResult) => void }) {
  const t = useTheme();
  const [picked, setPicked] = useState<string | null>(null);
  const layout = input.layout ?? (input.options.length > 4 ? 'row' : 'grid');
  return (
    <View style={[styles.choices, layout === 'list' && styles.choicesList, layout === 'row' && styles.choicesRow]}>
      {input.options.map((o) => {
        const isAnswer = o.id === input.answer;
        const show = picked !== null;
        const state = show && isAnswer ? 'correct' : show && picked === o.id ? 'wrong' : 'idle';
        const bg = state === 'correct' ? t.successSoft : state === 'wrong' ? t.dangerSoft : t.surface;
        const border = state === 'correct' ? t.success : state === 'wrong' ? t.danger : t.border;
        return (
          <Pressable
            key={o.id}
            testID={`choice-${o.id}`}
            accessibilityRole="button"
            accessibilityLabel={o.label}
            disabled={locked || picked !== null}
            onPress={() => {
              setPicked(o.id);
              onAnswer({ correct: isAnswer });
            }}
            style={({ pressed }) => [
              styles.choice,
              layout === 'list' && styles.choiceList,
              layout === 'row' && styles.choiceRow,
              layout === 'grid' && styles.choiceGrid,
              { backgroundColor: bg, borderColor: border, borderBottomWidth: state === 'idle' ? 3 : 2 },
              pressed && { transform: [{ translateY: 1 }], borderBottomWidth: 2 },
            ]}>
            <AppText
              variant={layout === 'row' ? 'heading' : 'bodyStrong'}
              color={state === 'correct' ? 'success' : state === 'wrong' ? 'danger' : 'text'}
              align="center"
              numberOfLines={2}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------- keyboard

function KeyboardAnswer({ input, locked, onAnswer }: { input: Extract<QuestionInput, { type: 'keyboard' }>; locked: boolean; onAnswer: (r: AnswerResult) => void }) {
  const labels = useProgress((s) => s.settings.keyboardLabels);
  const naming = useProgress((s) => s.settings.naming);
  const [marks, setMarks] = useState<Record<number, KeyMark>>({});
  const [done, setDone] = useState(false);
  return (
    <PianoKeyboard
      low={input.low}
      high={input.high}
      labels={labels}
      naming={naming}
      disabled={locked || done}
      marks={marks}
      height={160}
      onPress={(m) => {
        const ok = input.answer.includes(m);
        setDone(true);
        const next: Record<number, KeyMark> = { [m]: ok ? 'correct' : 'wrong' };
        if (!ok) input.answer.forEach((a) => (next[a] = 'correct'));
        setMarks(next);
        onAnswer({ correct: ok });
      }}
    />
  );
}

// ---------------------------------------------------------------- staff tap

function StaffTapAnswer({ input, locked, onAnswer }: { input: Extract<QuestionInput, { type: 'staffTap' }>; locked: boolean; onAnswer: (r: AnswerResult) => void }) {
  const [pos, setPos] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const ok = pos === input.answerPos;
  return (
    <View style={{ gap: Spacing.four }}>
      <PaperCard>
        <Score
          spec={{
            clef: input.clef,
            keyFifths: input.keyFifths ?? 0,
            notes: checked
              ? [
                  ...(ok || pos === null ? [] : [{ pitches: [pitchAtPosition(pos, input.clef)], duration: 'w' as const, state: 'wrong' as const }]),
                  { pitches: [pitchAtPosition(input.answerPos, input.clef)], duration: 'w' as const, state: 'correct' as const },
                ]
              : [],
          }}
          space={14}
          minLedgerRoom={2}
          ghostPos={checked ? null : pos}
          onStaffPress={locked || checked ? undefined : (p) => (setPos(p), haptic.tap())}
          testID="staff-tap"
        />
      </PaperCard>
      <AppText variant="caption" color="textSecondary" align="center">
        {checked ? (ok ? 'Perfectly placed.' : 'The correct position is shown.') : pos === null ? 'Tap a line or space on the staff.' : 'Tap again to adjust, then check.'}
      </AppText>
      {!checked && (
        <Button
          label="Check"
          disabled={pos === null || locked}
          onPress={() => {
            setChecked(true);
            onAnswer({ correct: ok });
          }}
          testID="check"
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------- rhythm tap

function RhythmTapAnswer({ input, locked, onAnswer }: { input: Extract<QuestionInput, { type: 'rhythmTap' }>; locked: boolean; onAnswer: (r: AnswerResult) => void }) {
  const t = useTheme();
  const { spec, bpm } = input;
  const beatMs = 60000 / bpm;
  const time = spec.time ?? { beats: 4, unit: 4 };
  const countIn = time.unit === 8 ? 6 : measureBeats(time);
  const beatsPerBar = time.unit === 8 ? 6 : time.beats;
  const clickMs = time.unit === 8 ? beatMs / 2 : beatMs;
  const [phase, setPhase] = useState<'idle' | 'count' | 'run' | 'done'>('idle');
  const [count, setCount] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const [states, setStates] = useState<NoteState[]>([]);
  const taps = useRef<number[]>([]);
  const t0 = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pb = usePlayback();
  const scale = useSharedValue(1);
  const padStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const expected = onsets(spec.notes);
  const total = totalBeats(spec.notes);

  const start = () => {
    pb.stop();
    taps.current = [];
    setStates([]);
    setPhase('count');
    const now = clock() + 100;
    t0.current = now + countIn * (time.unit === 8 ? clickMs : beatMs);
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, Math.max(0, ms - clock())));
    const nClicks = countIn;
    for (let i = 0; i < nClicks; i++) {
      at(now + i * clickMs, () => {
        click(i % beatsPerBar === 0);
        setCount(nClicks - i);
      });
    }
    // metronome continues softly while playing
    const runClicks = Math.ceil((total * beatMs) / clickMs);
    for (let i = 0; i < runClicks; i++) at(t0.current + i * clickMs, () => click(i % beatsPerBar === 0));
    at(t0.current, () => setPhase('run'));
    expected.forEach((e) => at(t0.current + e.beat * beatMs, () => setCursor(e.index)));
    at(t0.current + total * beatMs + beatMs * 0.5, finish);
  };

  const finish = () => {
    setCursor(null);
    const tol = Math.max(110, Math.min(200, beatMs * 0.28));
    const used = new Set<number>();
    const st: NoteState[] = spec.notes.map(() => 'default');
    let hits = 0;
    expected.forEach((e) => {
      const target = t0.current + e.beat * beatMs;
      let best = -1;
      let bestD = Infinity;
      taps.current.forEach((tp, i) => {
        const d = Math.abs(tp - target);
        if (!used.has(i) && d < bestD) {
          best = i;
          bestD = d;
        }
      });
      if (best >= 0 && bestD <= tol) {
        used.add(best);
        hits++;
        st[e.index] = 'correct';
      } else st[e.index] = 'wrong';
    });
    const extra = taps.current.length - used.size;
    const score = hits / (expected.length + extra * 0.5);
    setStates(st);
    setPhase('done');
    onAnswer({ correct: score >= 0.75, score, summary: `${hits} of ${expected.length} notes on time${extra ? ` · ${extra} extra tap${extra > 1 ? 's' : ''}` : ''}` });
  };

  const tap = () => {
    if (phase !== 'run' && phase !== 'count') return;
    taps.current.push(Date.now());
    playMidi(84, 0.35);
    haptic.light();
    scale.set(withSequence(withTiming(0.94, { duration: 60 }), withTiming(1, { duration: 120 })));
  };

  const shown = { ...spec, notes: spec.notes.map((n, i) => ({ ...n, state: states[i] ?? (pb.index === i ? 'active' : 'default') })) };

  return (
    <View style={{ gap: Spacing.four }}>
      <PaperCard>
        <MultiScore spec={shown} cursor={cursor} />
        {phase === 'idle' && (
          <View style={styles.playRow}>
            <PlayButton label="Listen first" playing={pb.playing} onPress={() => (pb.playing ? pb.stop() : pb.play(spec, bpm))} />
          </View>
        )}
      </PaperCard>
      {phase === 'idle' ? (
        <Button label={`Start · ♩ = ${Math.round(bpm)}`} icon="play" onPress={start} disabled={locked} testID="rhythm-start" />
      ) : (
        <Animated.View style={padStyle}>
          <Pressable
            {...instantPress}
            onPressIn={tap}
            disabled={phase === 'done'}
            testID="tap-pad"
            accessibilityRole="button"
            accessibilityLabel="Tap pad"
            style={[styles.pad, { backgroundColor: phase === 'done' ? t.surfaceAlt : t.primary }]}>
            {phase === 'count' ? (
              <Animated.Text entering={FadeIn} key={count} style={styles.padCount}>
                {count}
              </Animated.Text>
            ) : (
              <>
                <Icon name="hand" size={30} color={phase === 'done' ? t.textTertiary : '#fff'} />
                <Text style={[styles.padText, phase === 'done' && { color: t.textTertiary }]}>{phase === 'done' ? 'Done' : 'TAP'}</Text>
              </>
            )}
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------- sight-reading

function SequenceAnswer({ input, locked, onAnswer }: { input: Extract<QuestionInput, { type: 'sequence' }>; locked: boolean; onAnswer: (r: AnswerResult) => void; fast?: boolean }) {
  const labels = useProgress((s) => s.settings.keyboardLabels);
  const naming = useProgress((s) => s.settings.naming);
  const notes = input.spec.notes;
  const playable = notes.map((n, i) => (isRest(n) ? -1 : i)).filter((i) => i >= 0);
  const [pos, setPos] = useState(0);
  const [states, setStates] = useState<NoteState[]>(notes.map(() => 'default'));
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [marks, setMarks] = useState<Record<number, KeyMark>>({});
  const [done, setDone] = useState(false);
  const pb = usePlayback();
  const cur = playable[pos];

  const press = (m: number) => {
    if (done || cur === undefined) return;
    const target = midi(notes[cur].pitches[0]);
    if (m === target) {
      const st = [...states];
      st[cur] = missed.has(cur) ? 'wrong' : 'correct';
      setStates(st);
      setMarks({ [m]: 'correct' });
      const next = pos + 1;
      if (next >= playable.length) {
        setDone(true);
        const firstTry = playable.filter((i) => !missed.has(i)).length;
        const score = firstTry / playable.length;
        setTimeout(() => onAnswer({ correct: score >= 0.7, score, summary: `${firstTry} of ${playable.length} notes right first time` }), 250);
      }
      setPos(next);
    } else {
      setMissed((s) => new Set(s).add(cur));
      setMarks({ [m]: 'wrong' });
    }
  };

  const shown = {
    ...input.spec,
    notes: notes.map((n, i) => ({ ...n, state: pb.index === i ? ('active' as const) : i === cur && !done ? ('active' as const) : states[i] })),
  };

  return (
    <View style={{ gap: Spacing.three }}>
      <PaperCard>
        <MultiScore spec={shown} cursor={done ? null : cur} />
        <View style={styles.playRow}>
          <AppText variant="caption" tint={Paper.ghost} style={{ flex: 1 }}>
            {done ? 'Finished' : `Note ${Math.min(pos + 1, playable.length)} of ${playable.length}`}
          </AppText>
          <PlayButton label="Hear it" playing={pb.playing} onPress={() => (pb.playing ? pb.stop() : pb.play(input.spec, input.bpm))} />
        </View>
      </PaperCard>
      <PianoKeyboard low={input.low} high={input.high} marks={marks} labels={labels} naming={naming} onPress={press} disabled={locked || done} height={150} />
    </View>
  );
}

const styles = StyleSheet.create({
  question: { gap: Spacing.five, flex: 1 },
  prompt: { fontSize: 23, lineHeight: 29 },
  inputArea: { marginTop: 'auto', paddingTop: Spacing.two },
  ear: { borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.eight, gap: Spacing.four },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  // Android does not stretch children of a wrapping column, so lists must not wrap.
  choicesList: { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch' },
  choicesRow: { flexWrap: 'nowrap', justifyContent: 'center', gap: 6 },
  choice: {
    borderWidth: 2,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceList: { paddingVertical: 15, paddingHorizontal: 16 },
  choiceRow: { flexGrow: 1, flexBasis: 0, minWidth: 0, height: 58, paddingHorizontal: 2 },
  choiceGrid: { flexBasis: '47%', flexGrow: 1, minHeight: 60, paddingHorizontal: 10 },
  playRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 4 },
  pad: { height: 150, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', gap: 6 },
  padText: { color: '#fff', fontFamily: 'Jakarta-ExtraBold', fontSize: 18, letterSpacing: 3 },
  padCount: { color: '#fff', fontFamily: 'Jakarta-ExtraBold', fontSize: 56 },
});
