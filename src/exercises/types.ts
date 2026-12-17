import type { KeyMark } from '@/components/piano-keyboard';
import type { ChordQuality, IntervalQuality } from '@/theory/harmony';
import type { Clef, Pitch } from '@/theory/pitch';
import type { DurationType, ScoreNote, ScoreSpec, TimeSignature } from '@/theory/rhythm';

export type Visual =
  | { type: 'score'; spec: ScoreSpec; playable?: boolean; bpm?: number }
  | { type: 'keyboard'; low: number; high: number; marks: Record<number, KeyMark>; labels?: boolean }
  | { type: 'glyph'; text: string; caption?: string }
  | { type: 'text'; text: string };

export type AudioCue =
  | { kind: 'pitches'; pitches: Pitch[]; harmonic?: boolean }
  | { kind: 'notes'; notes: ScoreNote[]; bpm: number }
  | { kind: 'sequence'; chords: Pitch[][]; gapMs: number };

export interface Choice {
  id: string;
  label: string;
  /** Optional music-font glyph shown instead of / above the label. */
  glyph?: string;
}

export type QuestionInput =
  | { type: 'choices'; options: Choice[]; answer: string; layout?: 'grid' | 'row' | 'list' }
  | { type: 'keyboard'; low: number; high: number; answer: number[]; anyOctave?: boolean }
  | { type: 'staffTap'; clef: Clef; answerPos: number; keyFifths?: number }
  | { type: 'rhythmTap'; spec: ScoreSpec; bpm: number }
  | { type: 'sequence'; spec: ScoreSpec; low: number; high: number; bpm: number };

export interface Question {
  id: string;
  prompt: string;
  visual?: Visual;
  audio?: AudioCue;
  autoPlay?: boolean;
  input: QuestionInput;
  explain?: string;
  /** Mastery-tracking key, e.g. "treble:E4". */
  noteKey?: string;
  /** Number of notes this question asks the learner to read (stats). */
  notesRead?: number;
}

export interface Mcq {
  q: string;
  a: string;
  wrong: string[];
  explain?: string;
  visual?: Visual;
}

export type ExerciseSpec =
  | { kind: 'noteName'; clef: Clef | 'grand'; pool: string[] }
  | { kind: 'noteKey'; clef: Clef | 'grand'; pool: string[] }
  | { kind: 'placeNote'; clef: Clef; pool: string[] }
  | { kind: 'lineSpace'; clef: Clef; pool: string[] }
  | { kind: 'alphabet' }
  | { kind: 'keyFind'; letters: string[]; low?: number; high?: number }
  | { kind: 'durationName'; values: DurationType[]; rests?: boolean; dotted?: boolean }
  | { kind: 'durationBeats'; values: DurationType[]; rests?: boolean; dotted?: boolean }
  | { kind: 'measureComplete'; times: TimeSignature[]; level: number }
  | { kind: 'rhythmTap'; time: TimeSignature; level: number; measures: number; bpm: number }
  | { kind: 'halfWhole' }
  | { kind: 'accidentalKey'; pool: string[] }
  | { kind: 'enharmonic' }
  | { kind: 'stepSkip'; clef: Clef }
  | { kind: 'intervalNumber'; clef: Clef; max: number }
  | { kind: 'intervalQuality'; clef: Clef; set: string[] }
  | { kind: 'earInterval'; set: string[]; harmonic?: boolean }
  | { kind: 'keySig'; clef: Clef; maxFifths: number; mode: 'major' | 'minor' | 'both'; sharpsOnly?: boolean; flatsOnly?: boolean }
  | { kind: 'scaleDegree'; fifths: number[] }
  | { kind: 'chordQuality'; clef: Clef; qualities: ChordQuality[] }
  | { kind: 'chordName'; clef: Clef; roots: string[]; qualities: ChordQuality[] }
  | { kind: 'inversion'; clef: Clef }
  | { kind: 'roman'; fifths: number[] }
  | { kind: 'earChord'; qualities: ChordQuality[] }
  | { kind: 'cadence' }
  | { kind: 'symbol'; set: 'dynamics' | 'articulation' | 'tempo' | 'navigation' }
  | { kind: 'mcq'; bank: Mcq[] }
  | { kind: 'sightRead'; clef: Clef; keyFifths: number; time: TimeSignature; measures: number; level: number; mode?: 'major' | 'minor' }
  | { kind: 'bestEnding'; fifths: number[] }
  | { kind: 'progression'; fifths: number[] };

export type { ChordQuality, IntervalQuality };
