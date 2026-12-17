/**
 * Compact authoring helpers for lesson content.
 *
 * notes("C4:q D4:q E4:h") → ScoreNote[]
 *   "r:q"          rest
 *   "C4+E4+G4:w"   chord
 *   "C4:q."        dotted
 *   "C4:q=C"       label under the note
 *   "C4:q~"        tie to next
 *   "C4:q^s"       articulation (s staccato, a accent, t tenuto, f fermata)
 */
import type { ExerciseSpec, Visual } from '@/exercises/types';
import { type Clef, p } from '@/theory/pitch';
import type { DurationType, DynamicMark, ScoreNote, TimeSignature } from '@/theory/rhythm';

import type { PracticeStep, TeachStep } from './types';

const ART = { s: 'staccato', a: 'accent', t: 'tenuto', f: 'fermata' } as const;

export function notes(src: string): ScoreNote[] {
  return src
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      let rest = tok;
      let label: string | undefined;
      const eq = rest.indexOf('=');
      if (eq >= 0) {
        label = rest.slice(eq + 1).replace(/_/g, ' ');
        rest = rest.slice(0, eq);
      }
      let articulation: ScoreNote['articulation'];
      const caret = rest.indexOf('^');
      if (caret >= 0) {
        articulation = ART[rest[caret + 1] as keyof typeof ART];
        rest = rest.slice(0, caret);
      }
      const tie = rest.endsWith('~');
      if (tie) rest = rest.slice(0, -1);
      const [pitchPart, durPart] = rest.split(':');
      const dotted = durPart.endsWith('.');
      const duration = durPart.replace('.', '') as DurationType;
      const pitches = pitchPart === 'r' ? [] : pitchPart.split('+').map(p);
      return { pitches, duration, dots: dotted ? 1 : 0, label, tie, articulation } as ScoreNote;
    });
}

export function score(
  clef: Clef | 'grand',
  src: string,
  opts: { key?: number; time?: [number, 2 | 4 | 8]; final?: boolean; bars?: boolean; dynamic?: DynamicMark; playable?: boolean; bpm?: number } = {},
): Visual {
  const time: TimeSignature | undefined = opts.time ? { beats: opts.time[0], unit: opts.time[1] } : undefined;
  return {
    type: 'score',
    spec: { clef, keyFifths: opts.key ?? 0, time, notes: notes(src), finalBar: opts.final, barlines: opts.bars, dynamic: opts.dynamic },
    playable: opts.playable ?? true,
    bpm: opts.bpm,
  };
}

export function keyboard(low: number, high: number, hints: number[] = [], labels = true): Visual {
  return { type: 'keyboard', low, high, marks: Object.fromEntries(hints.map((m) => [m, 'hint' as const])), labels };
}

export function teach(title: string, body: string, visual?: Visual): TeachStep {
  return { kind: 'teach', title, body, visual };
}

export function drill(spec: ExerciseSpec, count = 6): PracticeStep {
  return { kind: 'practice', spec, count };
}

export const T44: TimeSignature = { beats: 4, unit: 4 };
export const T34: TimeSignature = { beats: 3, unit: 4 };
export const T24: TimeSignature = { beats: 2, unit: 4 };
export const T68: TimeSignature = { beats: 6, unit: 8 };
