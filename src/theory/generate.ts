/**
 * Procedural material for sight-reading and rhythm practice.
 *
 * Melodies follow the conventions used in graded sight-reading books
 * (ABRSM/RCM/Paul Harris style): mostly stepwise motion, occasional skips,
 * phrases of 2 or 4 bars, a half-cadence feel mid-way and a final long tonic.
 */
import { keyAlter, tonicOf } from './harmony';
import { type Clef, diatonic, fromDiatonic, type Pitch, staffPosition } from './pitch';
import { pick, randInt, weighted } from './random';
import { DURATION_BEATS, type DurationType, measureBeats, type ScoreNote, type TimeSignature } from './rhythm';

export interface RhythmCell {
  /** Durations in the cell (dotted values written as "q."). */
  tokens: string[];
  beats: number;
}

function cell(src: string): RhythmCell {
  const tokens = src.split(' ');
  const beats = tokens.reduce((s, t) => {
    const r = t.startsWith('r') ? t.slice(1) : t;
    const dotted = r.endsWith('.');
    const d = DURATION_BEATS[r.replace('.', '') as DurationType];
    return s + (dotted ? d * 1.5 : d);
  }, 0);
  return { tokens, beats };
}

/** Rhythm vocabularies by level, as beat-sized "cells". */
export const RHYTHM_LEVELS: Record<number, RhythmCell[]> = {
  1: ['q', 'h', 'w'].map(cell),
  2: ['q', 'h', 'rq', 'h.', 'w'].map(cell),
  3: ['q', 'h', 'rq', '8 8', 'h.'].map(cell),
  4: ['q', 'h', '8 8', 'q. 8', 'rq', 'h.', 'r8 8'].map(cell),
  5: ['q', '8 8', 'q. 8', '16 16 16 16', '8 16 16', '16 16 8', '8 q 8', 'rq'].map(cell),
};

/** Compound-time (6/8) cells, each one dotted-quarter beat or more. */
const COMPOUND_CELLS: RhythmCell[][] = [
  ['q.', 'q 8', '8 8 8', 'h.'].map(cell),
  ['q.', 'q 8', '8 8 8', '8 q', 'r8 8 8'].map(cell),
];

/** The closing bar of a phrase: a little motion, then a long tonic. */
function cadenceBar(time: TimeSignature, level: number): string[] {
  const mb = measureBeats(time);
  if (time.unit === 8) return level <= 2 ? ['h.'] : ['8', '8', '8', 'q.'];
  if (mb === 4) return level <= 1 ? ['w'] : [...rhythmMeasure(2, Math.min(level, 3)), 'h'];
  if (mb === 3) return level <= 1 ? ['h.'] : ['q', 'h'];
  if (mb === 2) return level <= 1 ? ['h'] : ['q', 'q'];
  return [...rhythmMeasure(mb - 1, Math.min(level, 2)), 'q'];
}

/** Fill `beats` with rhythm cells. Always ends exactly on the bar line. */
export function rhythmMeasure(beats: number, level: number, preferLong = false, compound = false): string[] {
  const cells = compound ? COMPOUND_CELLS[Math.min(5, Math.max(1, level)) <= 3 ? 0 : 1] : RHYTHM_LEVELS[Math.min(5, Math.max(1, level))];
  const out: string[] = [];
  let left = beats;
  let guard = 0;
  while (left > 0 && guard++ < 50) {
    const fitting = cells.filter((c) => c.beats <= left);
    if (fitting.length === 0) {
      out.push(left >= 1 ? 'q' : '8');
      left -= left >= 1 ? 1 : 0.5;
      continue;
    }
    const c = preferLong ? fitting.reduce((a, b) => (b.beats > a.beats ? b : a)) : pick(fitting);
    out.push(...c.tokens);
    left -= c.beats;
  }
  return out;
}

function tokenToNote(tok: string, pitch: Pitch | null): ScoreNote {
  const isR = tok.startsWith('r');
  const core = isR ? tok.slice(1) : tok;
  const dotted = core.endsWith('.');
  return {
    pitches: isR || !pitch ? [] : [pitch],
    duration: core.replace('.', '') as DurationType,
    dots: dotted ? 1 : 0,
  };
}

export interface RhythmOptions {
  time: TimeSignature;
  measures: number;
  level: number;
}

/** A rhythm-only line (engraved on B4) for tapping exercises. */
export function generateRhythm({ time, measures, level }: RhythmOptions): ScoreNote[] {
  const pitch: Pitch = { step: 6, alter: 0, octave: 4 };
  const out: ScoreNote[] = [];
  const mb = measureBeats(time);
  for (let m = 0; m < measures; m++) {
    const toks = rhythmMeasure(mb, level, false, time.unit === 8);
    // never start an exercise on a rest – it is unfair for a first read
    if (m === 0 && toks[0].startsWith('r')) toks[0] = toks[0].slice(1);
    out.push(...toks.map((t) => tokenToNote(t, pitch)));
  }
  return out;
}

export interface MelodyOptions {
  clef: Clef;
  keyFifths: number;
  time: TimeSignature;
  measures: number;
  /** 1 – 5: controls rhythm vocabulary and leap size. */
  level: number;
  /** Diatonic range relative to tonic (in steps). Defaults to a five-finger position. */
  range?: [low: number, high: number];
  mode?: 'major' | 'minor';
}

/** The tonic octave that sits most comfortably on each clef. */
function tonicForClef(fifths: number, clef: Clef, mode: 'major' | 'minor'): Pitch {
  const centre = clef === 'treble' ? 34 : clef === 'bass' ? 22 : 28; // B4, D3, C4 as diatonic
  let best = tonicOf(fifths, mode, 4);
  let bestDist = Infinity;
  for (const oct of [2, 3, 4, 5]) {
    const t = tonicOf(fifths, mode, oct);
    const dist = Math.abs(diatonic(t) + 2 - centre);
    if (dist < bestDist) {
      best = t;
      bestDist = dist;
    }
  }
  return best;
}

export function generateMelody(opts: MelodyOptions): ScoreNote[] {
  const { clef, keyFifths, time, measures, level } = opts;
  const mode = opts.mode ?? 'major';
  const tonic = tonicForClef(keyFifths, clef, mode);
  const t0 = diatonic(tonic);
  const [lo, hi] = opts.range ?? (level <= 2 ? [0, 4] : level <= 3 ? [-3, 5] : [-4, 7]);
  const maxLeap = level <= 1 ? 2 : level <= 2 ? 2 : level <= 3 ? 4 : 5;
  const mb = measureBeats(time);

  const spell = (d: number): Pitch => {
    const base = fromDiatonic(d);
    let alter = keyAlter(keyFifths, base.step);
    // harmonic minor: raise the leading tone
    if (mode === 'minor' && ((d - t0) % 7 + 7) % 7 === 6) alter = (alter + 1) as Pitch['alter'];
    return { ...base, alter };
  };

  const chordTones = [0, 2, 4];
  let cur = t0 + pick(level <= 1 ? [0] : chordTones);
  const out: ScoreNote[] = [];

  for (let m = 0; m < measures; m++) {
    const last = m === measures - 1;
    const midPhrase = measures >= 4 && m === measures / 2 - 1;
    let toks: string[];
    if (last) {
      toks = cadenceBar(time, level);
    } else {
      toks = rhythmMeasure(mb, level, false, time.unit === 8);
      if (m === 0 && toks[0].startsWith('r')) toks[0] = toks[0].slice(1);
    }

    toks.forEach((tok, i) => {
      if (tok.startsWith('r')) {
        out.push(tokenToNote(tok, null));
        return;
      }
      const isFinal = last && i === toks.length - 1;
      const isPenultimate = last && i === toks.length - 2;
      if (isFinal) {
        cur = t0;
      } else if (isPenultimate) {
        cur = pick([t0 + 1, t0 - 1, t0 + 4 > hi + t0 ? t0 + 1 : t0 + 4].filter((d) => d >= t0 + lo && d <= t0 + hi));
      } else if (midPhrase && i === toks.length - 1) {
        cur = t0 + pick([1, 4].filter((x) => x >= lo && x <= hi));
      } else if (out.length > 0) {
        const move = weighted<number>([
          [1, 34], [-1, 34], [0, level <= 1 ? 6 : 10], [2, 8], [-2, 8],
          [3, maxLeap >= 3 ? 3 : 0], [-3, maxLeap >= 3 ? 3 : 0],
          [4, maxLeap >= 4 ? 2 : 0], [-4, maxLeap >= 4 ? 2 : 0],
          [5, maxLeap >= 5 ? 1 : 0], [-5, maxLeap >= 5 ? 1 : 0],
        ]);
        let next = cur + move;
        if (next < t0 + lo || next > t0 + hi) next = cur - move;
        cur = Math.max(t0 + lo, Math.min(t0 + hi, next));
      }
      out.push(tokenToNote(tok, spell(cur)));
    });
  }
  return out;
}

/** Random natural pitch within a staff-position range of a clef. */
export function randomNoteOnClef(clef: Clef, lowPos: number, highPos: number): Pitch {
  const anchor = clef === 'treble' ? 30 : clef === 'bass' ? 18 : 24;
  return fromDiatonic(anchor + randInt(lowPos, highPos));
}

export function positionOf(pitch: Pitch, clef: Clef): number {
  return staffPosition(pitch, clef);
}
