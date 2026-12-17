/**
 * Practice trainers: configurable, endlessly generated drills in the spirit
 * of dedicated music-reading trainers, plus a personalised Daily Workout.
 */
import type { IconName } from '@/components/ui/icon';
import { pool } from '@/exercises/generators';
import type { ExerciseSpec } from '@/exercises/types';
import { p, pitchKey, type Clef } from '@/theory/pitch';
import { pick } from '@/theory/random';
import type { TimeSignature } from '@/theory/rhythm';

import type { ProgressState } from '@/store/progress';

export interface TrainerOption {
  key: string;
  label: string;
  choices: { value: string; label: string }[];
  default: string;
}

export interface TrainerDef {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  options: TrainerOption[];
  /** Sprint = 60-second race; set = fixed number of questions. */
  modes: ('sprint' | 'set')[];
  setSize: number;
  specs: (o: Record<string, string>) => ExerciseSpec[];
}

const RANGES: Record<string, Record<string, string[]>> = {
  treble: {
    core: pool('E4 F4 G4 A4 B4 C5 D5 E5 F5'),
    full: pool('C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5'),
    ledger: pool('F3 G3 A3 B3 C4 D4 G5 A5 B5 C6 D6'),
  },
  bass: {
    core: pool('G2 A2 B2 C3 D3 E3 F3 G3 A3'),
    full: pool('E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4'),
    ledger: pool('A1 B1 C2 D2 E2 B3 C4 D4 E4 F4'),
  },
  alto: {
    core: pool('F3 G3 A3 B3 C4 D4 E4 F4 G4'),
    full: pool('D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4 A4 B4'),
    ledger: pool('B2 C3 D3 A4 B4 C5'),
  },
  grand: {
    core: pool('F3 G3 A3 B3 C4 D4 E4 F4 G4'),
    full: pool('E2 G2 B2 D3 F3 A3 C4 E4 G4 B4 D5 F5 A5'),
    ledger: pool('C2 E2 A3 B3 C4 D4 E4 A5 C6'),
  },
};

const TIMES: Record<string, TimeSignature> = {
  '44': { beats: 4, unit: 4 },
  '34': { beats: 3, unit: 4 },
  '24': { beats: 2, unit: 4 },
  '68': { beats: 6, unit: 8 },
};

export const TRAINERS: TrainerDef[] = [
  {
    id: 'notes',
    title: 'Note Reading',
    subtitle: 'Name notes at speed on any clef',
    icon: 'eye',
    color: '#5B3DF5',
    modes: ['sprint', 'set'],
    setSize: 25,
    options: [
      { key: 'clef', label: 'Clef', default: 'treble', choices: [{ value: 'treble', label: 'Treble' }, { value: 'bass', label: 'Bass' }, { value: 'grand', label: 'Grand' }, { value: 'alto', label: 'Alto' }] },
      { key: 'range', label: 'Range', default: 'core', choices: [{ value: 'core', label: 'On staff' }, { value: 'full', label: 'Full' }, { value: 'ledger', label: 'Ledger' }] },
      { key: 'input', label: 'Answer with', default: 'names', choices: [{ value: 'names', label: 'Names' }, { value: 'keys', label: 'Keyboard' }] },
    ],
    specs: (o) => {
      const clef = o.clef as Clef | 'grand';
      const pl = RANGES[o.clef][o.range];
      return [o.input === 'keys' ? { kind: 'noteKey', clef, pool: pl } : { kind: 'noteName', clef, pool: pl }];
    },
  },
  {
    id: 'rhythm',
    title: 'Rhythm Tapping',
    subtitle: 'Tap rhythms in time with a metronome',
    icon: 'hand',
    color: '#F2711C',
    modes: ['set'],
    setSize: 6,
    options: [
      { key: 'time', label: 'Meter', default: '44', choices: [{ value: '44', label: '4/4' }, { value: '34', label: '3/4' }, { value: '24', label: '2/4' }, { value: '68', label: '6/8' }] },
      { key: 'level', label: 'Level', default: '2', choices: ['1', '2', '3', '4', '5'].map((v) => ({ value: v, label: v })) },
      { key: 'bpm', label: 'Tempo', default: '72', choices: [{ value: '60', label: '60' }, { value: '72', label: '72' }, { value: '90', label: '90' }, { value: '110', label: '110' }] },
    ],
    specs: (o) => {
      const time = TIMES[o.time];
      const bpm = Number(o.bpm) * (time.unit === 8 ? 1.6 : 1);
      return [{ kind: 'rhythmTap', time, level: Number(o.level), measures: 2, bpm }];
    },
  },
  {
    id: 'sight-reading',
    title: 'Sight-Reading',
    subtitle: 'Fresh melodies, generated for your level',
    icon: 'book',
    color: '#C98A0B',
    modes: ['set'],
    setSize: 5,
    options: [
      { key: 'clef', label: 'Clef', default: 'treble', choices: [{ value: 'treble', label: 'Treble' }, { value: 'bass', label: 'Bass' }] },
      { key: 'key', label: 'Key', default: '0', choices: [{ value: '0', label: 'C' }, { value: '1', label: 'G' }, { value: '-1', label: 'F' }, { value: '2', label: 'D' }, { value: '-2', label: 'B♭' }, { value: 'any', label: 'Mix' }] },
      { key: 'level', label: 'Level', default: '1', choices: ['1', '2', '3', '4', '5'].map((v) => ({ value: v, label: v })) },
      { key: 'time', label: 'Meter', default: '44', choices: [{ value: '44', label: '4/4' }, { value: '34', label: '3/4' }, { value: '68', label: '6/8' }] },
    ],
    specs: (o) => {
      const keys = o.key === 'any' ? [0, 1, -1, 2, -2, 3, -3] : [Number(o.key)];
      return keys.map((k) => ({ kind: 'sightRead', clef: o.clef as Clef, keyFifths: k, time: TIMES[o.time], measures: Number(o.level) >= 3 ? 4 : 2, level: Number(o.level) }));
    },
  },
  {
    id: 'intervals',
    title: 'Intervals',
    subtitle: 'Recognise distances on the staff',
    icon: 'stack',
    color: '#0E9AA7',
    modes: ['sprint', 'set'],
    setSize: 20,
    options: [
      { key: 'type', label: 'Identify', default: 'number', choices: [{ value: 'number', label: 'Number' }, { value: 'quality', label: 'Full name' }] },
      { key: 'clef', label: 'Clef', default: 'treble', choices: [{ value: 'treble', label: 'Treble' }, { value: 'bass', label: 'Bass' }] },
    ],
    specs: (o) =>
      o.type === 'number'
        ? [{ kind: 'intervalNumber', clef: o.clef as Clef, max: 8 }]
        : [{ kind: 'intervalQuality', clef: o.clef as Clef, set: ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'] }],
  },
  {
    id: 'ear',
    title: 'Ear Training',
    subtitle: 'Hear intervals, chords and cadences',
    icon: 'ear',
    color: '#B4398C',
    modes: ['set'],
    setSize: 15,
    options: [
      { key: 'what', label: 'Train', default: 'intervals', choices: [{ value: 'intervals', label: 'Intervals' }, { value: 'chords', label: 'Chords' }, { value: 'cadences', label: 'Cadences' }] },
      { key: 'level', label: 'Level', default: 'easy', choices: [{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }] },
    ],
    specs: (o) => {
      if (o.what === 'cadences') return [{ kind: 'cadence' }];
      if (o.what === 'chords') {
        const qs = o.level === 'easy' ? (['major', 'minor'] as const) : o.level === 'medium' ? (['major', 'minor', 'diminished', 'augmented'] as const) : (['maj7', 'dom7', 'min7', 'm7b5', 'dim7'] as const);
        return [{ kind: 'earChord', qualities: [...qs] }];
      }
      const set = o.level === 'easy' ? ['M2', 'M3', 'P5', 'P8'] : o.level === 'medium' ? ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'P8'] : ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
      return [{ kind: 'earInterval', set, harmonic: o.level === 'hard' }];
    },
  },
  {
    id: 'keysigs',
    title: 'Key Signatures',
    subtitle: 'All 15 major and minor keys',
    icon: 'key',
    color: '#E0384B',
    modes: ['sprint', 'set'],
    setSize: 20,
    options: [
      { key: 'mode', label: 'Keys', default: 'major', choices: [{ value: 'major', label: 'Major' }, { value: 'minor', label: 'Minor' }, { value: 'both', label: 'Both' }] },
      { key: 'max', label: 'Up to', default: '4', choices: [{ value: '2', label: '2 ♯/♭' }, { value: '4', label: '4 ♯/♭' }, { value: '7', label: '7 ♯/♭' }] },
      { key: 'clef', label: 'Clef', default: 'treble', choices: [{ value: 'treble', label: 'Treble' }, { value: 'bass', label: 'Bass' }] },
    ],
    specs: (o) => [{ kind: 'keySig', clef: o.clef as Clef, maxFifths: Number(o.max), mode: o.mode as 'major' | 'minor' | 'both' }],
  },
  {
    id: 'chords',
    title: 'Chords',
    subtitle: 'Triads, inversions, sevenths, numerals',
    icon: 'waveform',
    color: '#7A4DE0',
    modes: ['sprint', 'set'],
    setSize: 20,
    options: [
      { key: 'type', label: 'Identify', default: 'triads', choices: [{ value: 'triads', label: 'Triads' }, { value: 'inversions', label: 'Inversions' }, { value: 'sevenths', label: '7ths' }, { value: 'roman', label: 'Numerals' }] },
    ],
    specs: (o) => {
      if (o.type === 'inversions') return [{ kind: 'inversion', clef: 'treble' }];
      if (o.type === 'sevenths') return [{ kind: 'chordQuality', clef: 'treble', qualities: ['maj7', 'dom7', 'min7', 'm7b5', 'dim7'] }];
      if (o.type === 'roman') return [{ kind: 'roman', fifths: [0, 1, -1, 2, -2] }];
      return [
        { kind: 'chordName', clef: 'treble', roots: pool('C4 D4 E4 F4 G4 A4 Bb3 Eb4'), qualities: ['major', 'minor', 'diminished'] },
        { kind: 'chordQuality', clef: 'treble', qualities: ['major', 'minor', 'diminished', 'augmented'] },
      ];
    },
  },
  {
    id: 'symbols',
    title: 'Terms & Signs',
    subtitle: 'Dynamics, tempo, articulation, road maps',
    icon: 'sparkles',
    color: '#159E63',
    modes: ['sprint', 'set'],
    setSize: 20,
    options: [
      { key: 'set', label: 'Topic', default: 'all', choices: [{ value: 'all', label: 'All' }, { value: 'dynamics', label: 'Dynamics' }, { value: 'tempo', label: 'Tempo' }, { value: 'articulation', label: 'Articulation' }] },
    ],
    specs: (o) =>
      o.set === 'all'
        ? (['dynamics', 'tempo', 'articulation', 'navigation'] as const).map((set) => ({ kind: 'symbol', set }))
        : [{ kind: 'symbol', set: o.set as 'dynamics' | 'tempo' | 'articulation' }],
  },
];

export function findTrainer(id: string) {
  return TRAINERS.find((t) => t.id === id);
}

/**
 * Daily Workout: a 12-question mix weighted towards the learner's weakest
 * notes (lowest accuracy / slowest responses) plus rhythm and theory review.
 */
export function workoutSpecs(s: ProgressState): ExerciseSpec[] {
  const weak = (clef: 'treble' | 'bass', fallback: string[]) => {
    const scored = fallback.map((n) => {
      const st = s.noteStats[`${clef}:${pitchKey(p(n))}`];
      const acc = st ? st.correct / st.seen : 0.5;
      const speed = st ? Math.min(1, st.ms / 4000) : 0.5;
      return { n, w: 1 - acc + speed * 0.5 };
    });
    scored.sort((a, b) => b.w - a.w);
    return scored.slice(0, 6).map((x) => x.n);
  };
  const done = Object.keys(s.lessons).length;
  const specs: ExerciseSpec[] = [
    { kind: 'noteName', clef: 'treble', pool: weak('treble', RANGES.treble.full) },
    { kind: 'noteName', clef: 'treble', pool: weak('treble', RANGES.treble.full) },
    { kind: 'noteKey', clef: 'treble', pool: weak('treble', RANGES.treble.core) },
    { kind: 'noteName', clef: 'bass', pool: weak('bass', RANGES.bass.full) },
    { kind: 'noteName', clef: 'bass', pool: weak('bass', RANGES.bass.full) },
    { kind: 'stepSkip', clef: 'treble' },
    { kind: 'durationBeats', values: ['w', 'h', 'q', '8'], dotted: done > 15 },
    { kind: 'rhythmTap', time: pick([TIMES['44'], TIMES['34']]), level: done > 15 ? 3 : 2, measures: 2, bpm: 72 },
    { kind: 'intervalNumber', clef: 'treble', max: done > 20 ? 8 : 5 },
    { kind: 'keySig', clef: 'treble', maxFifths: done > 20 ? 4 : 2, mode: 'major' },
    { kind: 'symbol', set: pick(['dynamics', 'tempo', 'articulation'] as const) },
    { kind: 'sightRead', clef: 'treble', keyFifths: done > 20 ? pick([0, 1, -1]) : 0, time: TIMES['44'], measures: 2, level: done > 25 ? 2 : 1 },
  ];
  return specs;
}
