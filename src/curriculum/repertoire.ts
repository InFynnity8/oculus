/**
 * Public-domain repertoire for sight-reading play-along, graded like an exam
 * syllabus. Melodies are the composers' themes, set in learner-friendly
 * octaves (and simplified where noted).
 */
import type { Clef } from '@/theory/pitch';
import type { TimeSignature } from '@/theory/rhythm';

import { notes } from './dsl';

export interface Piece {
  id: string;
  title: string;
  composer: string;
  detail: string;
  grade: string;
  clef: Clef;
  keyFifths: number;
  time: TimeSignature;
  bpm: number;
  src: string;
}

export const REPERTOIRE: Piece[] = [
  {
    id: 'clair-de-lune',
    title: 'Au clair de la lune',
    composer: 'Traditional (French)',
    detail: 'Five-finger C position. A perfect first piece.',
    grade: 'Prep',
    clef: 'treble',
    keyFifths: 0,
    time: { beats: 4, unit: 4 },
    bpm: 80,
    src: 'C4:q C4:q C4:q D4:q E4:h D4:h C4:q E4:q D4:q D4:q C4:w',
  },
  {
    id: 'mozart-twinkle',
    title: 'Ah, vous dirai-je, maman',
    composer: 'W. A. Mozart · K. 265 (theme)',
    detail: 'The theme Mozart wrote twelve variations on — better known as "Twinkle, Twinkle".',
    grade: 'Prep',
    clef: 'treble',
    keyFifths: 0,
    time: { beats: 4, unit: 4 },
    bpm: 88,
    src: 'C4:q C4:q G4:q G4:q A4:q A4:q G4:h F4:q F4:q E4:q E4:q D4:q D4:q C4:h G4:q G4:q F4:q F4:q E4:q E4:q D4:h G4:q G4:q F4:q F4:q E4:q E4:q D4:h C4:q C4:q G4:q G4:q A4:q A4:q G4:h F4:q F4:q E4:q E4:q D4:q D4:q C4:h',
  },
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    composer: 'L. van Beethoven · Symphony No. 9',
    detail: 'Stepwise motion and one famous dotted rhythm.',
    grade: 'Grade 1',
    clef: 'treble',
    keyFifths: 0,
    time: { beats: 4, unit: 4 },
    bpm: 92,
    src: 'E4:q E4:q F4:q G4:q G4:q F4:q E4:q D4:q C4:q C4:q D4:q E4:q E4:q. D4:8 D4:h E4:q E4:q F4:q G4:q G4:q F4:q E4:q D4:q C4:q C4:q D4:q E4:q D4:q. C4:8 C4:h',
  },
  {
    id: 'haydn-surprise',
    title: 'Surprise Symphony (theme)',
    composer: 'J. Haydn · Symphony No. 94, II',
    detail: 'Broken chords in eighth notes — read the C major triad shapes.',
    grade: 'Grade 1',
    clef: 'treble',
    keyFifths: 0,
    time: { beats: 2, unit: 4 },
    bpm: 84,
    src: 'C4:8 C4:8 E4:8 E4:8 G4:8 G4:8 E4:q F4:8 F4:8 D4:8 D4:8 B3:8 B3:8 G3:q',
  },
  {
    id: 'pachelbel-canon',
    title: 'Canon in D (ground bass)',
    composer: 'J. Pachelbel',
    detail: 'The famous repeating bass line. Bass clef, D major.',
    grade: 'Grade 1',
    clef: 'bass',
    keyFifths: 2,
    time: { beats: 4, unit: 4 },
    bpm: 66,
    src: 'D3:h A2:h B2:h F#2:h G2:h D2:h G2:h A2:h',
  },
  {
    id: 'beethoven-5',
    title: 'Symphony No. 5 (opening)',
    composer: 'L. van Beethoven',
    detail: 'Fate knocks: C minor, rests on the downbeat and fermatas.',
    grade: 'Grade 2',
    clef: 'treble',
    keyFifths: -3,
    time: { beats: 2, unit: 4 },
    bpm: 108,
    src: 'r:8 G4:8 G4:8 G4:8 Eb4:h^f r:8 F4:8 F4:8 F4:8 D4:h^f',
  },
  {
    id: 'minuet-in-g',
    title: 'Minuet in G',
    composer: 'C. Petzold · Anna Magdalena Bach Notebook',
    detail: 'A graceful dance in 3/4 with scale runs. Remember F♯!',
    grade: 'Grade 2',
    clef: 'treble',
    keyFifths: 1,
    time: { beats: 3, unit: 4 },
    bpm: 96,
    src: 'D5:q G4:8 A4:8 B4:8 C5:8 D5:q G4:q G4:q E5:q C5:8 D5:8 E5:8 F#5:8 G5:q G4:q G4:q C5:q D5:8 C5:8 B4:8 A4:8 B4:q C5:8 B4:8 A4:8 G4:8 F#4:q G4:8 A4:8 B4:8 G4:8 A4:h.',
  },
  {
    id: 'kleine-nachtmusik',
    title: 'Eine kleine Nachtmusik',
    composer: 'W. A. Mozart · K. 525 (opening, an octave lower)',
    detail: 'Arpeggios up the G and D major chords, with crisp rests.',
    grade: 'Grade 3',
    clef: 'treble',
    keyFifths: 1,
    time: { beats: 4, unit: 4 },
    bpm: 100,
    src: 'G4:q r:8 D4:8 G4:q r:8 D4:8 G4:8 D4:8 G4:8 B4:8 D5:h C5:q r:8 A4:8 C5:q r:8 A4:8 C5:8 A4:8 F#4:8 A4:8 D4:h',
  },
];

export function pieceNotes(piece: Piece) {
  return notes(piece.src);
}
