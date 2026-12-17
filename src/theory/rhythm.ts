/**
 * Rhythm & score model shared by the engraver, the audio engine and the
 * exercise generators. Durations are measured in quarter-note beats.
 */
import type { Clef, Pitch } from './pitch';

export type DurationType = 'w' | 'h' | 'q' | '8' | '16';

export const DURATION_BEATS: Record<DurationType, number> = { w: 4, h: 2, q: 1, '8': 0.5, '16': 0.25 };

export const DURATION_NAMES: Record<DurationType, { us: string; uk: string }> = {
  w: { us: 'Whole note', uk: 'Semibreve' },
  h: { us: 'Half note', uk: 'Minim' },
  q: { us: 'Quarter note', uk: 'Crotchet' },
  '8': { us: 'Eighth note', uk: 'Quaver' },
  '16': { us: 'Sixteenth note', uk: 'Semiquaver' },
};

export const REST_NAMES: Record<DurationType, string> = {
  w: 'Whole rest',
  h: 'Half rest',
  q: 'Quarter rest',
  '8': 'Eighth rest',
  '16': 'Sixteenth rest',
};

export type NoteState = 'default' | 'active' | 'correct' | 'wrong' | 'ghost';

export interface ScoreNote {
  /** Empty array = rest. More than one = chord. */
  pitches: Pitch[];
  duration: DurationType;
  dots?: 0 | 1;
  tie?: boolean;
  state?: NoteState;
  /** Optional label drawn under the note (note name, counting, etc.). */
  label?: string;
  /** Grand staff: 0 = upper staff, 1 = lower staff. */
  staff?: 0 | 1;
  /** Articulation drawn above/below the head. */
  articulation?: 'staccato' | 'accent' | 'tenuto' | 'fermata';
}

export interface TimeSignature {
  beats: number;
  unit: 2 | 4 | 8;
}

export interface ScoreSpec {
  clef: Clef | 'grand';
  keyFifths?: number;
  time?: TimeSignature;
  notes: ScoreNote[];
  /** Automatically insert bar lines from the time signature. Default true when time is set. */
  barlines?: boolean;
  /** Keep bar-line logic from `time` but do not print the time signature (continuation lines). */
  hideTime?: boolean;
  /** Draw a final double bar. */
  finalBar?: boolean;
  /** Dynamic marking text drawn under the first note (SMuFL glyph key). */
  dynamic?: DynamicMark;
}

export type DynamicMark = 'ppp' | 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff' | 'fff' | 'sfz';

export function noteBeats(n: Pick<ScoreNote, 'duration' | 'dots'>): number {
  const b = DURATION_BEATS[n.duration];
  return n.dots ? b * 1.5 : b;
}

/** Length of one measure in quarter-note beats. */
export function measureBeats(time: TimeSignature): number {
  return time.beats * (4 / time.unit);
}

export function rest(duration: DurationType, dots: 0 | 1 = 0): ScoreNote {
  return { pitches: [], duration, dots };
}

export function isRest(n: ScoreNote): boolean {
  return n.pitches.length === 0;
}

/**
 * Parse a compact rhythm string, e.g. "q q h | 8 8 q h" (r prefix = rest,
 * trailing "." = dotted). Bar symbols are ignored (bars are inferred).
 */
export function parseRhythm(src: string, pitch: Pitch = RHYTHM_PITCH): ScoreNote[] {
  return src
    .split(/\s+/)
    .filter((t) => t && t !== '|')
    .map((tok) => {
      const isR = tok.startsWith('r');
      const core = tok.replace(/^r/, '');
      const dotted = core.endsWith('.');
      const duration = core.replace('.', '') as DurationType;
      if (!(duration in DURATION_BEATS)) throw new Error(`Invalid rhythm token: ${tok}`);
      return { pitches: isR ? [] : [pitch], duration, dots: dotted ? 1 : 0 };
    });
}

/** Rhythm-only exercises are engraved on the middle line of a treble staff. */
export const RHYTHM_PITCH: Pitch = { step: 6, alter: 0, octave: 4 };

/** Onset times (in beats) for every non-rest note in a sequence. */
export function onsets(notes: ScoreNote[], includeRests = false): { beat: number; index: number }[] {
  const out: { beat: number; index: number }[] = [];
  let t = 0;
  notes.forEach((n, index) => {
    if (includeRests || !isRest(n)) out.push({ beat: t, index });
    t += noteBeats(n);
  });
  return out;
}

export function totalBeats(notes: ScoreNote[]): number {
  return notes.reduce((s, n) => s + noteBeats(n), 0);
}

export const COMMON_TIMES: TimeSignature[] = [
  { beats: 4, unit: 4 },
  { beats: 3, unit: 4 },
  { beats: 2, unit: 4 },
  { beats: 6, unit: 8 },
];
