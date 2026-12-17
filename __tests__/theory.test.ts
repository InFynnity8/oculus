import { describe, expect, it } from '@jest/globals';

import { generateMelody, generateRhythm } from '@/theory/generate';
import { chord, chordSymbol, diatonicTriad, intervalAbove, intervalBetween, intervalName, keyAlter, keyName, scale, tonicOf } from '@/theory/harmony';
import { fromMidi, fullName, midi, p, pitchKey, staffPosition } from '@/theory/pitch';
import { measureBeats, noteBeats, parseRhythm, totalBeats } from '@/theory/rhythm';

const names = (ps: ReturnType<typeof p>[]) => ps.map(pitchKey).join(' ');

describe('pitch', () => {
  it('maps scientific pitch to MIDI', () => {
    expect(midi(p('C4'))).toBe(60);
    expect(midi(p('A4'))).toBe(69);
    expect(midi(p('Bb3'))).toBe(58);
    expect(midi(p('C#5'))).toBe(73);
  });

  it('places notes on the staff (0 = bottom line)', () => {
    expect(staffPosition(p('E4'), 'treble')).toBe(0);
    expect(staffPosition(p('F5'), 'treble')).toBe(8);
    expect(staffPosition(p('C4'), 'treble')).toBe(-2); // first ledger line below
    expect(staffPosition(p('G2'), 'bass')).toBe(0);
    expect(staffPosition(p('C4'), 'bass')).toBe(10); // first ledger line above
    expect(staffPosition(p('C4'), 'alto')).toBe(4); // middle line
  });

  it('spells MIDI numbers with sharps or flats', () => {
    expect(pitchKey(fromMidi(61))).toBe('C#4');
    expect(pitchKey(fromMidi(61, true))).toBe('Db4');
    expect(fullName(p('F#4'))).toBe('F♯4');
    expect(fullName(p('C4'), 'solfege')).toBe('Do4');
  });
});

describe('intervals', () => {
  it('names intervals by number and quality', () => {
    expect(intervalName(intervalBetween(p('C4'), p('E4')))).toBe('Major 3rd');
    expect(intervalName(intervalBetween(p('C4'), p('Eb4')))).toBe('Minor 3rd');
    expect(intervalName(intervalBetween(p('C4'), p('G4')))).toBe('Perfect 5th');
    expect(intervalName(intervalBetween(p('C4'), p('F#4')))).toBe('Augmented 4th');
    expect(intervalName(intervalBetween(p('C4'), p('Gb4')))).toBe('Diminished 5th');
    expect(intervalName(intervalBetween(p('C4'), p('C5')))).toBe('Perfect Octave');
    expect(intervalName(intervalBetween(p('E4'), p('C5')))).toBe('Minor 6th');
  });

  it('builds intervals above a note with correct spelling', () => {
    expect(pitchKey(intervalAbove(p('D4'), 3, 'M'))).toBe('F#4');
    expect(pitchKey(intervalAbove(p('Bb3'), 5, 'P'))).toBe('F4');
    expect(pitchKey(intervalAbove(p('E4'), 2, 'm'))).toBe('F4');
  });
});

describe('scales and keys', () => {
  it('spells major and minor scales by letter', () => {
    expect(names(scale(p('G4')))).toBe('G4 A4 B4 C5 D5 E5 F#5 G5');
    expect(names(scale(p('F4')))).toBe('F4 G4 A4 Bb4 C5 D5 E5 F5');
    expect(names(scale(p('A4'), 'harmonic minor'))).toBe('A4 B4 C5 D5 E5 F5 G#5 A5');
  });

  it('knows key signatures', () => {
    expect(keyName(2)).toBe('D major');
    expect(keyName(-3, 'minor')).toBe('C minor');
    expect(keyAlter(2, 3)).toBe(1); // F# in D major
    expect(keyAlter(-1, 6)).toBe(-1); // Bb in F major
    expect(keyAlter(-1, 2)).toBe(0); // E natural in F major
    expect(pitchKey(tonicOf(-2))).toBe('Bb4');
  });
});

describe('chords', () => {
  it('stacks thirds with the right qualities', () => {
    expect(names(chord(p('D4'), 'major'))).toBe('D4 F#4 A4');
    expect(names(chord(p('B4'), 'diminished'))).toBe('B4 D5 F5');
    expect(names(chord(p('G4'), 'dom7'))).toBe('G4 B4 D5 F5');
    expect(names(chord(p('C4'), 'major', 1))).toBe('E4 G4 C5');
    expect(chordSymbol(p('F#4'), 'minor')).toBe('F♯m');
  });

  it('labels diatonic triads with Roman numerals', () => {
    const romans = [1, 2, 3, 4, 5, 6, 7].map((d) => diatonicTriad(p('C4'), d).roman);
    expect(romans).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
  });
});

describe('rhythm', () => {
  it('parses rhythm strings and sums beats', () => {
    const r = parseRhythm('q q h | q. 8 h');
    expect(r).toHaveLength(6);
    expect(totalBeats(r)).toBe(8);
    expect(noteBeats({ duration: 'h', dots: 1 })).toBe(3);
    expect(measureBeats({ beats: 6, unit: 8 })).toBe(3);
  });
});

describe('generators', () => {
  const times = [
    { beats: 4, unit: 4 },
    { beats: 3, unit: 4 },
    { beats: 2, unit: 4 },
    { beats: 6, unit: 8 },
  ] as const;

  it.each(times)('rhythms fill whole bars of %o', (time) => {
    for (let level = 1; level <= 5; level++) {
      for (let i = 0; i < 20; i++) {
        const notes = generateRhythm({ time: { ...time }, measures: 2, level });
        expect(totalBeats(notes)).toBeCloseTo(measureBeats(time) * 2);
        expect(notes[0].pitches.length).toBe(1); // never starts on a rest
      }
    }
  });

  it('melodies fill their bars and end on the tonic', () => {
    for (const fifths of [0, 1, -1, 2, -2, 3]) {
      for (let level = 1; level <= 5; level++) {
        for (let i = 0; i < 10; i++) {
          const time = { beats: 4, unit: 4 } as const;
          const notes = generateMelody({ clef: 'treble', keyFifths: fifths, time, measures: 4, level });
          expect(totalBeats(notes)).toBeCloseTo(16);
          const last = notes[notes.length - 1].pitches[0];
          expect(last.step).toBe(tonicOf(fifths).step);
          // every note respects the key signature
          notes.forEach((n) => n.pitches.forEach((pt) => expect(pt.alter).toBe(keyAlter(fifths, pt.step))));
        }
      }
    }
  });
});
