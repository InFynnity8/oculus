/**
 * Pitch model. A pitch is a spelled note: letter (step), alteration and
 * octave (scientific pitch notation, middle C = C4). Keeping the spelling
 * (rather than just a MIDI number) is essential for notation: F# and Gb sound
 * the same but sit on different staff positions.
 */

export type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6; // C D E F G A B
export type Alter = -2 | -1 | 0 | 1 | 2;

export interface Pitch {
  step: Step;
  alter: Alter;
  octave: number;
}

export type Clef = 'treble' | 'bass' | 'alto';

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];
export const SOLFEGE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'] as const;

const STEP_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export type NamingSystem = 'letters' | 'solfege';

export function p(name: string): Pitch {
  const m = /^([A-Ga-g])(##|bb|#|b|x)?(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Invalid pitch: ${name}`);
  const step = LETTERS.indexOf(m[1].toUpperCase() as Letter) as Step;
  const acc = m[2] ?? '';
  const alter = (
    acc === '#' ? 1 : acc === '##' || acc === 'x' ? 2 : acc === 'b' ? -1 : acc === 'bb' ? -2 : 0
  ) as Alter;
  return { step, alter, octave: Number(m[3]) };
}

export function midi(pitch: Pitch): number {
  return 12 * (pitch.octave + 1) + STEP_SEMITONES[pitch.step] + pitch.alter;
}

/** Diatonic index: counts letter names from C0. Used for staff placement. */
export function diatonic(pitch: Pitch): number {
  return pitch.octave * 7 + pitch.step;
}

export function fromDiatonic(d: number, alter: Alter = 0): Pitch {
  const octave = Math.floor(d / 7);
  return { step: (((d % 7) + 7) % 7) as Step, alter, octave };
}

export function samePitch(a: Pitch, b: Pitch): boolean {
  return a.step === b.step && a.alter === b.alter && a.octave === b.octave;
}

export function accidentalSymbol(alter: Alter): string {
  return alter === 1 ? '♯' : alter === -1 ? '♭' : alter === 2 ? '𝄪' : alter === -2 ? '𝄫' : '';
}

export function letterName(pitch: Pitch, system: NamingSystem = 'letters'): string {
  const base = system === 'solfege' ? SOLFEGE[pitch.step] : LETTERS[pitch.step];
  return base + accidentalSymbol(pitch.alter);
}

export function fullName(pitch: Pitch, system: NamingSystem = 'letters'): string {
  return letterName(pitch, system) + pitch.octave;
}

export function pitchKey(pitch: Pitch): string {
  const acc = pitch.alter > 0 ? '#'.repeat(pitch.alter) : 'b'.repeat(-pitch.alter);
  return `${LETTERS[pitch.step]}${acc}${pitch.octave}`;
}

/** Sharp-spelled pitch from a MIDI number (or flat-spelled if preferFlats). */
export function fromMidi(n: number, preferFlats = false): Pitch {
  const octave = Math.floor(n / 12) - 1;
  const pc = ((n % 12) + 12) % 12;
  const sharpMap: [Step, Alter][] = [
    [0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0],
  ];
  const flatMap: [Step, Alter][] = [
    [0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0],
  ];
  const [step, alter] = (preferFlats ? flatMap : sharpMap)[pc];
  return { step, alter, octave };
}

export function isBlackKey(n: number): boolean {
  return [1, 3, 6, 8, 10].includes(((n % 12) + 12) % 12);
}

/** Bottom staff line, as a diatonic index, for each clef. */
const CLEF_BOTTOM_LINE: Record<Clef, number> = {
  treble: diatonic({ step: 2, alter: 0, octave: 4 }), // E4
  bass: diatonic({ step: 4, alter: 0, octave: 2 }), // G2
  alto: diatonic({ step: 3, alter: 0, octave: 3 }), // F3
};

/**
 * Staff position: 0 = bottom line, 1 = first space, … 8 = top line.
 * Negative / >8 values need ledger lines.
 */
export function staffPosition(pitch: Pitch, clef: Clef): number {
  return diatonic(pitch) - CLEF_BOTTOM_LINE[clef];
}

export function pitchAtPosition(pos: number, clef: Clef, alter: Alter = 0): Pitch {
  return fromDiatonic(pos + CLEF_BOTTOM_LINE[clef], alter);
}

export function isLine(pos: number): boolean {
  return pos % 2 === 0;
}

/** Inclusive diatonic range of naturals between two pitches. */
export function naturalsBetween(low: string, high: string): Pitch[] {
  const lo = diatonic(p(low));
  const hi = diatonic(p(high));
  const out: Pitch[] = [];
  for (let d = lo; d <= hi; d++) out.push(fromDiatonic(d));
  return out;
}

export function frequency(midiNumber: number): number {
  return 440 * Math.pow(2, (midiNumber - 69) / 12);
}
