import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { playChord, playPitch, playSequence } from '@/audio';
import { PianoKeyboard } from '@/components/piano-keyboard';
import { Icon } from '@/components/ui/icon';
import { AppText } from '@/components/ui/text';
import { MusicFont, Paper, Radius } from '@/constants/theme';
import type { AudioCue, Visual } from '@/exercises/types';
import { Score } from '@/notation/Score';
import Svg, { Text as SvgText } from 'react-native-svg';
import type { ScoreSpec } from '@/theory/rhythm';

export function PaperCard({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
  return <View style={[styles.paper, compact && { paddingVertical: 10 }]}>{children}</View>;
}

export function PlayButton({ onPress, playing, label = 'Listen', testID }: { onPress: () => void; playing?: boolean; label?: string; testID?: string }) {
  return (
    <Pressable onPress={onPress} style={styles.play} accessibilityRole="button" accessibilityLabel={label} testID={testID} hitSlop={8}>
      <Icon name={playing ? 'stop' : 'play'} size={14} color={Paper.active} />
      <Text style={styles.playLabel}>{label}</Text>
    </Pressable>
  );
}

/** Plays a whole score spec, highlighting notes as they sound. */
export function usePlayback() {
  const cancel = useRef<(() => void) | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const stop = () => {
    cancel.current?.();
    cancel.current = null;
    setIndex(null);
  };
  useEffect(() => () => cancel.current?.(), []);
  const play = (spec: ScoreSpec, bpm = 84) => {
    stop();
    cancel.current = playSequence(spec.notes, {
      bpm,
      onStep: (i) => setIndex(i),
      onDone: () => {
        cancel.current = null;
        setIndex(null);
      },
    });
  };
  return { play, stop, index, playing: index !== null };
}

export function playCue(cue: AudioCue): () => void {
  if (cue.kind === 'pitches') {
    if (cue.harmonic) {
      playChord(cue.pitches);
      return () => {};
    }
    const timers = cue.pitches.map((pt, i) => setTimeout(() => playPitch(pt), i * 650));
    return () => timers.forEach(clearTimeout);
  }
  if (cue.kind === 'sequence') {
    const timers = cue.chords.map((c, i) => setTimeout(() => playChord(c), i * cue.gapMs));
    return () => timers.forEach(clearTimeout);
  }
  return playSequence(cue.notes, { bpm: cue.bpm });
}

export function VisualView({ visual, testID }: { visual: Visual; testID?: string }) {
  const pb = usePlayback();
  if (visual.type === 'score') {
    const spec = pb.index !== null ? { ...visual.spec, notes: visual.spec.notes.map((n, i) => (i === pb.index ? { ...n, state: 'active' as const } : n)) } : visual.spec;
    return (
      <PaperCard>
        <Score spec={spec} space={visual.spec.notes.length <= 2 ? 13 : 11} testID={testID} />
        {visual.playable && visual.spec.notes.some((n) => n.pitches.length) && (
          <View style={styles.playRow}>
            <PlayButton playing={pb.playing} onPress={() => (pb.playing ? pb.stop() : pb.play(visual.spec, visual.bpm))} />
          </View>
        )}
      </PaperCard>
    );
  }
  if (visual.type === 'keyboard') {
    return <PianoKeyboard low={visual.low} high={visual.high} marks={visual.marks} labels={visual.labels ?? true} height={120} />;
  }
  if (visual.type === 'glyph') {
    return (
      <PaperCard>
        <View style={styles.glyphBox} accessibilityLabel="Music symbol">
          <Svg width={240} height={130}>
            <SvgText x={120} y={86} textAnchor="middle" fontFamily={MusicFont} fontSize={64} fill={Paper.ink}>
              {visual.text}
            </SvgText>
          </Svg>
        </View>
        {visual.caption && (
          <AppText variant="caption" align="center" tint={Paper.ghost}>
            {visual.caption}
          </AppText>
        )}
      </PaperCard>
    );
  }
  return (
    <PaperCard>
      <AppText variant="heading" align="center" tint={Paper.ink}>
        {visual.text}
      </AppText>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: Paper.background,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#ECE6D6',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  playRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 4 },
  play: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: '#E4EEFB',
  },
  playLabel: { color: Paper.active, fontFamily: 'Jakarta-Bold', fontSize: 13 },
  glyphBox: { height: 130, alignItems: 'center', justifyContent: 'center' },
});
