/**
 * Intervals, scales, key signatures and chords — spelled correctly by letter,
 * the way a theory textbook (and an exam board) expects.
 */
import { type Alter, diatonic, fromDiatonic, LETTERS, midi, p, type Pitch, type Step } from './pitch';

// ---------------------------------------------------------------- intervals

export type IntervalQuality = 'P' | 'M' | 'm' | 'A' | 'd';

export interface Interval {
  number: number; // 1 = unison, 8 = octave …
  quality: IntervalQuality;
  semitones: number;
}

const PERFECT_NUMBERS = new Set([1, 4, 5, 8]);
const BASE_SEMITONES: Record<number, number> = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 };

export function intervalBetween(a: Pitch, b: Pitch): Interval {
  const [lo, hi] = diatonic(a) <= diatonic(b) ? [a, b] : [b, a];
  const number = diatonic(hi) - diatonic(lo) + 1;
  const semitones = midi(hi) - midi(lo);
  const simple = ((number - 1) % 7) + 1;
  const octaves = Math.floor((number - 1) / 7);
  const simpleKey = number === 8 ? 8 : simple;
  const base = BASE_SEMITONES[simpleKey] + (number === 8 ? 0 : octaves * 12);
  const diff = semitones - base;
  let quality: IntervalQuality;
  if (PERFECT_NUMBERS.has(simpleKey)) {
    quality = diff === 0 ? 'P' : diff < 0 ? 'd' : 'A';
  } else {
    quality = diff === 0 ? 'M' : diff === -1 ? 'm' : diff < -1 ? 'd' : 'A';
  }
  return { number, quality, semitones };
}

/** Build the pitch a given interval above `from`. */
export function intervalAbove(from: Pitch, number: number, quality: IntervalQuality): Pitch {
  const target = fromDiatonic(diatonic(from) + number - 1);
  const simple = ((number - 1) % 7) + 1;
  const octaves = Math.floor((number - 1) / 7);
  const key = number === 8 ? 8 : simple;
  let semis = BASE_SEMITONES[key] + (number === 8 ? 0 : octaves * 12);
  if (PERFECT_NUMBERS.has(key)) semis += quality === 'A' ? 1 : quality === 'd' ? -1 : 0;
  else semis += quality === 'm' ? -1 : quality === 'd' ? -2 : quality === 'A' ? 1 : 0;
  const alter = midi(from) + semis - midi(target);
  return { ...target, alter: alter as Alter };
}

const ORDINALS = ['', 'Unison', '2nd', '3rd', '4th', '5th', '6th', '7th', 'Octave'];
const QUALITY_NAMES: Record<IntervalQuality, string> = {
  P: 'Perfect',
  M: 'Major',
  m: 'Minor',
  A: 'Augmented',
  d: 'Diminished',
};

export function intervalNumberName(n: number): string {
  return ORDINALS[n] ?? `${n}th`;
}

export function intervalName(iv: Pick<Interval, 'number' | 'quality'>): string {
  if (iv.number === 1 && iv.quality === 'P') return 'Perfect Unison';
  return `${QUALITY_NAMES[iv.quality]} ${intervalNumberName(iv.number)}`;
}

export function intervalShort(iv: Pick<Interval, 'number' | 'quality'>): string {
  return `${iv.quality}${iv.number}`;
}

// ---------------------------------------------------------------- keys

/** Order of sharps / flats as letter steps. */
export const SHARP_ORDER: Step[] = [3, 0, 4, 1, 5, 2, 6]; // F C G D A E B
export const FLAT_ORDER: Step[] = [6, 2, 5, 1, 4, 0, 3]; // B E A D G C F

/** Major keys keyed by number of fifths (-7 … 7). */
export const MAJOR_KEYS: Record<number, string> = {
  [-7]: 'Cb', [-6]: 'Gb', [-5]: 'Db', [-4]: 'Ab', [-3]: 'Eb', [-2]: 'Bb', [-1]: 'F',
  0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#',
};

export const MINOR_KEYS: Record<number, string> = {
  [-7]: 'Ab', [-6]: 'Eb', [-5]: 'Bb', [-4]: 'F', [-3]: 'C', [-2]: 'G', [-1]: 'D',
  0: 'A', 1: 'E', 2: 'B', 3: 'F#', 4: 'C#', 5: 'G#', 6: 'D#', 7: 'A#',
};

export function prettyKey(name: string): string {
  return name.replace('#', '♯').replace('b', '♭');
}

export function keyName(fifths: number, mode: 'major' | 'minor' = 'major'): string {
  const n = mode === 'major' ? MAJOR_KEYS[fifths] : MINOR_KEYS[fifths];
  return `${prettyKey(n)} ${mode}`;
}

/** Alteration that the key signature applies to a letter step. */
export function keyAlter(fifths: number, step: Step): Alter {
  if (fifths > 0) return SHARP_ORDER.slice(0, fifths).includes(step) ? 1 : 0;
  if (fifths < 0) return FLAT_ORDER.slice(0, -fifths).includes(step) ? -1 : 0;
  return 0;
}

export function tonicOf(fifths: number, mode: 'major' | 'minor' = 'major', octave = 4): Pitch {
  const name = mode === 'major' ? MAJOR_KEYS[fifths] : MINOR_KEYS[fifths];
  return p(`${name}${octave}`);
}

// ---------------------------------------------------------------- scales

export type ScaleType = 'major' | 'natural minor' | 'harmonic minor' | 'melodic minor' | 'dorian' | 'phrygian' | 'lydian' | 'mixolydian' | 'locrian';

export const SCALE_PATTERNS: Record<ScaleType, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  'natural minor': [0, 2, 3, 5, 7, 8, 10],
  'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
  'melodic minor': [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
};

/** Spelled scale: one of each letter, ascending, plus the octave. */
export function scale(tonic: Pitch, type: ScaleType = 'major'): Pitch[] {
  const pattern = SCALE_PATTERNS[type];
  const base = midi(tonic);
  const out: Pitch[] = [];
  for (let i = 0; i <= 7; i++) {
    const target = fromDiatonic(diatonic(tonic) + i);
    const semis = i === 7 ? 12 : pattern[i];
    out.push({ ...target, alter: (base + semis - midi(target)) as Alter });
  }
  return out;
}

// ---------------------------------------------------------------- chords

export type ChordQuality = 'major' | 'minor' | 'diminished' | 'augmented' | 'maj7' | 'dom7' | 'min7' | 'm7b5' | 'dim7';

const CHORD_SEMITONES: Record<ChordQuality, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  maj7: [0, 4, 7, 11],
  dom7: [0, 4, 7, 10],
  min7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
};

export const CHORD_LABEL: Record<ChordQuality, string> = {
  major: 'Major',
  minor: 'Minor',
  diminished: 'Diminished',
  augmented: 'Augmented',
  maj7: 'Major 7th',
  dom7: 'Dominant 7th',
  min7: 'Minor 7th',
  m7b5: 'Half-diminished 7th',
  dim7: 'Diminished 7th',
};

const CHORD_SUFFIX: Record<ChordQuality, string> = {
  major: '',
  minor: 'm',
  diminished: '°',
  augmented: '+',
  maj7: 'maj7',
  dom7: '7',
  min7: 'm7',
  m7b5: 'ø7',
  dim7: '°7',
};

/** Root-position chord stacked in thirds, spelled by letter. */
export function chord(root: Pitch, quality: ChordQuality, inversion = 0): Pitch[] {
  const semis = CHORD_SEMITONES[quality];
  const base = midi(root);
  const notes = semis.map((s, i) => {
    const target = fromDiatonic(diatonic(root) + i * 2);
    return { ...target, alter: (base + s - midi(target)) as Alter };
  });
  for (let i = 0; i < inversion; i++) {
    const n = notes.shift()!;
    notes.push({ ...n, octave: n.octave + 1 });
  }
  return notes;
}

export function chordSymbol(root: Pitch, quality: ChordQuality): string {
  return LETTERS[root.step] + (root.alter === 1 ? '♯' : root.alter === -1 ? '♭' : '') + CHORD_SUFFIX[quality];
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const MAJOR_DIATONIC: ChordQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];

/** Diatonic triad on a scale degree (1-based) of a major key. */
export function diatonicTriad(tonic: Pitch, degree: number): { root: Pitch; quality: ChordQuality; roman: string; notes: Pitch[] } {
  const sc = scale(tonic, 'major');
  const root = sc[degree - 1];
  const quality = MAJOR_DIATONIC[degree - 1];
  let roman = ROMAN[degree - 1];
  if (quality !== 'major') roman = roman.toLowerCase();
  if (quality === 'diminished') roman += '°';
  return { root, quality, roman, notes: chord(root, quality) };
}
