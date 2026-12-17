/**
 * The Oculus course.
 *
 * Sequencing follows the order used by graded conservatory programmes
 * (ABRSM / RCM / Trinity theory and sight-reading syllabi) and classic method
 * books: landmark-note reading before mnemonic-only reading, pulse before
 * notation of rhythm, intervallic reading as the core sight-reading skill,
 * then keys, harmony, expression and finally composition.
 */
import { pool } from '@/exercises/generators';

import { drill, keyboard, score, T24, T34, T44, T68, teach } from './dsl';
import type { Lesson, Unit } from './types';

const TREBLE_ALL = pool('C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5');
const BASS_ALL = pool('E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4');

export const COURSE: Unit[] = [
  // ================================================================= UNIT 1
  {
    id: 'u1',
    grade: 'Prep',
    title: 'The Staff & Treble Clef',
    description: 'Where music lives on the page, and your first notes.',
    color: '#5B3DF5',
    icon: 'eye',
    badge: 'unit-1',
    lessons: [
      {
        id: 'u1-alphabet',
        title: 'The Musical Alphabet',
        summary: 'Seven letters that name every note.',
        steps: [
          teach(
            'Seven letters, forever repeating',
            'Music names notes with just seven letters: **A B C D E F G**. After G we start again at A.\n\nGoing up, letters move forward through the alphabet. Going down, they move backwards: G F E D C B A G …',
          ),
          teach(
            'Letters on the keyboard',
            'Each white key on a piano has one of these letters. **C** is the easiest to find: it is always just left of the group of **two black keys**.\n\nThe C nearest the middle of the piano is called **middle C** — it is our home base.',
            keyboard(48, 71, [60]),
          ),
          drill({ kind: 'alphabet' }, 6),
          drill({ kind: 'keyFind', letters: ['C', 'D', 'E'] }, 4),
          drill({ kind: 'keyFind', letters: ['F', 'G', 'A', 'B'] }, 4),
        ],
      },
      {
        id: 'u1-staff',
        title: 'Lines & Spaces',
        summary: 'Five lines, four spaces, endless music.',
        steps: [
          teach(
            'The staff',
            'Music is written on a **staff** (or stave): five lines and the four spaces between them. Lines and spaces are counted **from the bottom up**.\n\nThe higher a note sits on the staff, the higher it sounds.',
            score('treble', 'E4:q F4:q G4:q A4:q B4:q C5:q D5:q E5:q F5:q', { playable: true }),
          ),
          teach(
            'Line notes and space notes',
            'A **line note** has the line running through its middle. A **space note** sits between two lines, touching both.\n\nMoving from a line to the next space is one **step** — the next letter of the alphabet.',
            score('treble', 'E4:h=line F4:h=space G4:h=line A4:h=space'),
          ),
          drill({ kind: 'lineSpace', clef: 'treble', pool: TREBLE_ALL }, 8),
        ],
      },
      {
        id: 'u1-landmarks',
        title: 'Treble Clef Landmarks',
        summary: 'Middle C, Treble G and High C.',
        steps: [
          teach(
            'The treble (G) clef',
            'The **treble clef** curls around the **second line**, marking it as **G** above middle C. That is why it is also called the **G clef**.\n\nThe treble clef is used for higher sounds: the right hand on piano, violin, flute, voice.',
            score('treble', 'G4:w=G'),
          ),
          teach(
            'Landmark notes',
            'Professional readers do not spell out every note. They memorise a few **landmarks** and read the rest by step.\n\n**Middle C** sits on a small ledger line below the staff. **Treble G** is the clef line. **High C** is in the third space.',
            score('treble', 'C4:h=Middle_C G4:h=G C5:h=High_C'),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: pool('C4 G4 C5') }, 6),
          drill({ kind: 'noteKey', clef: 'treble', pool: pool('C4 G4 C5') }, 4),
          teach(
            'Reading from landmarks',
            'Notes next to a landmark are just one letter away. One step above G is **A**; one step below is **F**. One step above middle C is **D**.',
            score('treble', 'C4:q=C D4:q=D F4:q=F G4:q=G A4:q=A B4:q=B C5:q=C'),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: pool('C4 D4 F4 G4 A4 B4 C5') }, 8),
        ],
      },
      {
        id: 'u1-lines',
        title: 'Treble Line Notes',
        summary: 'Every Good Boy Does Fine.',
        steps: [
          teach(
            'E – G – B – D – F',
            'The five treble lines, from bottom to top, are **E G B D F**. Remember them with **"Every Good Boy Does Fine"**.\n\nNotice they are each a **skip** apart: E (skip F) G (skip A) B …',
            score('treble', 'E4:q=E G4:q=G B4:q=B D5:q=D F5:q=F'),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: pool('E4 G4 B4 D5 F5') }, 8),
          drill({ kind: 'placeNote', clef: 'treble', pool: pool('E4 G4 B4 D5 F5') }, 4),
        ],
      },
      {
        id: 'u1-spaces',
        title: 'Treble Space Notes',
        summary: 'The spaces spell FACE.',
        steps: [
          teach(
            'F – A – C – E',
            'The four treble spaces, from the bottom, spell **F A C E** — "face".\n\nAbove the top line (F) the next space note is **G**; below the bottom line (E) is **D**.',
            score('treble', 'F4:q=F A4:q=A C5:q=C E5:q=E'),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: pool('D4 F4 A4 C5 E5 G5') }, 8),
          drill({ kind: 'placeNote', clef: 'treble', pool: pool('F4 A4 C5 E5') }, 4),
        ],
      },
      {
        id: 'u1-mastery',
        title: 'Treble Clef Mastery',
        summary: 'Read and play C4 to G5 fluently.',
        steps: [
          teach(
            'Putting it together',
            'You now know every note from middle C to the G above the staff. Fluency comes from **speed**: aim to name each note in under two seconds.\n\nTip: first ask "line or space?", then jump from the nearest landmark.',
            score('treble', 'C4:8 D4:8 E4:8 F4:8 G4:8 A4:8 B4:8 C5:8 D5:8 E5:8 F5:8 G5:8', { playable: true }),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: TREBLE_ALL }, 10),
          drill({ kind: 'noteKey', clef: 'treble', pool: TREBLE_ALL }, 8),
        ],
      },
    ],
  },

  // ================================================================= UNIT 2
  {
    id: 'u2',
    grade: 'Prep',
    title: 'Bass Clef & Grand Staff',
    description: 'The low notes, and how both clefs join at middle C.',
    color: '#1F83D6',
    icon: 'music',
    badge: 'grand',
    lessons: [
      {
        id: 'u2-bass-clef',
        title: 'The Bass (F) Clef',
        summary: 'Bass F, Low C and middle C again.',
        steps: [
          teach(
            'The bass clef',
            'The **bass clef** has two dots that surround the **fourth line**, marking it as **F** below middle C — so it is also called the **F clef**.\n\nIt is used for low sounds: the left hand on piano, cello, bass guitar, tuba.',
            score('bass', 'F3:w=F'),
          ),
          teach(
            'Bass landmarks',
            '**Bass F** is the line between the dots. **Low C** sits in the second space. **Middle C** sits on a ledger line just above the bass staff — the same note as middle C in treble!',
            score('bass', 'C3:h=Low_C F3:h=F C4:h=Middle_C'),
          ),
          drill({ kind: 'noteName', clef: 'bass', pool: pool('C3 F3 C4') }, 6),
          drill({ kind: 'noteName', clef: 'bass', pool: pool('C3 D3 E3 F3 G3 A3 B3 C4') }, 8),
        ],
      },
      {
        id: 'u2-bass-lines',
        title: 'Bass Line Notes',
        summary: 'Good Boys Do Fine Always.',
        steps: [
          teach(
            'G – B – D – F – A',
            'Bass lines from bottom to top: **G B D F A** — **"Good Boys Do Fine Always"**.\n\nEvery bass note is two letters lower than the treble note in the same place. Treble bottom line is E; bass bottom line is G.',
            score('bass', 'G2:q=G B2:q=B D3:q=D F3:q=F A3:q=A'),
          ),
          drill({ kind: 'noteName', clef: 'bass', pool: pool('G2 B2 D3 F3 A3') }, 8),
          drill({ kind: 'placeNote', clef: 'bass', pool: pool('G2 B2 D3 F3 A3') }, 4),
        ],
      },
      {
        id: 'u2-bass-spaces',
        title: 'Bass Space Notes',
        summary: 'All Cows Eat Grass.',
        steps: [
          teach(
            'A – C – E – G',
            'Bass spaces from the bottom: **A C E G** — **"All Cows Eat Grass"**.',
            score('bass', 'A2:q=A C3:q=C E3:q=E G3:q=G'),
          ),
          drill({ kind: 'noteName', clef: 'bass', pool: pool('A2 C3 E3 G3') }, 8),
          drill({ kind: 'noteName', clef: 'bass', pool: BASS_ALL }, 8),
          drill({ kind: 'noteKey', clef: 'bass', pool: pool('C3 D3 E3 F3 G3 A3 B3 C4') }, 6),
        ],
      },
      {
        id: 'u2-grand',
        title: 'The Grand Staff',
        summary: 'Two staves, one instrument.',
        steps: [
          teach(
            'Joined by a brace',
            'Piano music uses the **grand staff**: a treble staff above a bass staff, joined by a **brace**. Usually the right hand reads the top, the left hand the bottom.\n\n**Middle C** sits exactly between them — one ledger line below treble, or one above bass.',
            score('grand', 'C3:q G3:q C4:q E4:q G4:q C5:q'),
          ),
          drill({ kind: 'noteName', clef: 'grand', pool: pool('C3 F3 A3 C4 E4 G4 C5') }, 10),
          drill({ kind: 'noteKey', clef: 'grand', pool: pool('F3 G3 A3 B3 C4 D4 E4 F4 G4') }, 6),
        ],
      },
      {
        id: 'u2-ledger',
        title: 'Ledger Lines',
        summary: 'Reading above and below the staff.',
        steps: [
          teach(
            'Extending the staff',
            '**Ledger lines** are short lines that extend the staff for notes that are too high or too low. Count them exactly like staff lines: line, space, line …\n\nAbove the treble staff: G (space), **A** (1st ledger line), B, **C6** (2nd ledger line).',
            score('treble', 'G5:q A5:q B5:q C6:q', { playable: true }),
          ),
          teach(
            'Below the staff',
            'Below the treble staff: D (space), **C4** (1 ledger line), B3, **A3** (2 ledger lines).\n\nBelow the bass staff: F2, **E2** (1 ledger line), D2, **C2** (2 ledger lines).',
            score('bass', 'F2:q E2:q D2:q C2:q'),
          ),
          drill({ kind: 'noteName', clef: 'treble', pool: pool('A3 B3 C4 G5 A5 B5 C6') }, 8),
          drill({ kind: 'noteName', clef: 'bass', pool: pool('C2 D2 E2 F2 B3 C4 D4 E4') }, 8),
        ],
      },
    ],
  },

  // ================================================================= UNIT 3
  {
    id: 'u3',
    grade: 'Grade 1',
    title: 'Rhythm Foundations',
    description: 'Pulse, note values, rests and time signatures.',
    color: '#F2711C',
    icon: 'timer',
    lessons: [
      {
        id: 'u3-pulse',
        title: 'Feel the Pulse',
        summary: 'The steady heartbeat under all music.',
        steps: [
          teach(
            'The beat',
            'Almost all music has a steady **pulse**, or **beat** — the thing you tap your foot to. Rhythm is how long each note lasts *measured in beats*.\n\nIn the next exercise, tap once for every note, exactly on the click.',
            score('treble', 'B4:q B4:q B4:q B4:q', { time: [4, 4], playable: true, bpm: 80 }),
          ),
          drill({ kind: 'rhythmTap', time: T44, level: 1, measures: 2, bpm: 70 }, 3),
        ],
      },
      {
        id: 'u3-values',
        title: 'Whole, Half & Quarter',
        summary: 'Notes that last 4, 2 and 1 beats.',
        steps: [
          teach(
            'Three basic values',
            'A **quarter note** (crotchet) is a filled head with a stem: **1 beat**.\nA **half note** (minim) is a hollow head with a stem: **2 beats**.\nA **whole note** (semibreve) is a hollow head without a stem: **4 beats**.',
            score('treble', 'B4:w=4 B4:h=2 B4:h=2 B4:q=1 B4:q=1 B4:q=1 B4:q=1', { time: [4, 4] }),
          ),
          teach(
            'Stems up or down',
            'Notes below the middle line have stems **up** on the right. Notes on or above the middle line have stems **down** on the left. The stem direction never changes the rhythm.',
            score('treble', 'E4:q G4:q B4:q D5:q'),
          ),
          drill({ kind: 'durationName', values: ['w', 'h', 'q'] }, 5),
          drill({ kind: 'durationBeats', values: ['w', 'h', 'q'] }, 5),
          drill({ kind: 'rhythmTap', time: T44, level: 1, measures: 2, bpm: 72 }, 3),
        ],
      },
      {
        id: 'u3-rests',
        title: 'Rests: Measured Silence',
        summary: 'Silence counts too.',
        steps: [
          teach(
            'Rests',
            'Every note value has a matching **rest** of the same length. The **whole rest** hangs below the 4th line; the **half rest** sits on the middle line ("a hat").\n\nThe **quarter rest** is the zig-zag. Keep counting through rests — never stop the beat!',
            score('treble', 'r:w r:h r:h r:q r:q r:q r:q', { time: [4, 4], playable: false }),
          ),
          drill({ kind: 'durationName', values: ['w', 'h', 'q'], rests: true }, 6),
          drill({ kind: 'rhythmTap', time: T44, level: 2, measures: 2, bpm: 72 }, 3),
        ],
      },
      {
        id: 'u3-time',
        title: 'Time Signatures',
        summary: '4/4, 3/4 and 2/4.',
        steps: [
          teach(
            'Bars and time signatures',
            '**Bar lines** divide music into **bars** (measures). The **time signature** tells you how many beats are in each bar.\n\nTop number: **how many** beats. Bottom number: **which note** gets one beat (4 = quarter note).',
            score('treble', 'C5:q B4:q A4:q G4:q A4:h G4:h', { time: [4, 4], final: true }),
          ),
          teach(
            'Common meters',
            '**4/4** (common time): four beats, a march or pop song.\n**3/4**: three beats — the waltz. Count "**1** 2 3".\n**2/4**: two beats — a polka or quick march.\n\nThe first beat of each bar (the **downbeat**) is the strongest.',
            score('treble', 'G4:h D5:q G4:h D5:q B4:h.', { time: [3, 4], final: true }),
          ),
          drill({ kind: 'measureComplete', times: [T44, T34, T24], level: 2 }, 6),
          drill({ kind: 'rhythmTap', time: T34, level: 2, measures: 2, bpm: 80 }, 3),
        ],
      },
      {
        id: 'u3-eighths',
        title: 'Eighth Notes',
        summary: 'Two notes per beat: 1 & 2 &.',
        steps: [
          teach(
            'Splitting the beat',
            'An **eighth note** (quaver) lasts **half a beat**. Alone it has a **flag**; in groups they are joined by a **beam**.\n\nCount them "**1 & 2 & 3 & 4 &**" — the number on the beat, "&" exactly halfway.',
            score('treble', 'B4:8=1 B4:8=& B4:8=2 B4:8=& B4:q=3 B4:q=4', { time: [4, 4], bpm: 72 }),
          ),
          drill({ kind: 'durationBeats', values: ['w', 'h', 'q', '8'] }, 4),
          drill({ kind: 'rhythmTap', time: T44, level: 3, measures: 2, bpm: 66 }, 4),
        ],
      },
      {
        id: 'u3-dots',
        title: 'Dots & Ties',
        summary: 'Making notes longer.',
        steps: [
          teach(
            'The dot',
            'A **dot** after a note adds **half its value** again.\n\nDotted half = 2 + 1 = **3 beats** (fills a whole bar of 3/4).\nDotted quarter = 1 + ½ = **1½ beats**, usually followed by an eighth.',
            score('treble', 'B4:h. B4:q B4:q. B4:8 B4:h', { time: [4, 4] }),
          ),
          teach(
            'The tie',
            'A **tie** is a curved line joining two notes of the **same pitch**. Play the first and hold it for both values — the second is not re-struck. Ties let a note last across a bar line.',
            score('treble', 'G4:h G4:q~ G4:q G4:w', { time: [4, 4] }),
          ),
          drill({ kind: 'durationBeats', values: ['h', 'q'], dotted: true }, 5),
          drill({ kind: 'measureComplete', times: [T44, T34], level: 3 }, 5),
          drill({ kind: 'rhythmTap', time: T44, level: 4, measures: 2, bpm: 66 }, 3),
        ],
      },
    ],
  },

  // ================================================================= UNIT 4
  {
    id: 'u4',
    grade: 'Grade 1',
    title: 'Keyboard & Accidentals',
    description: 'Half steps, whole steps, sharps and flats.',
    color: '#159E63',
    icon: 'piano',
    lessons: [
      {
        id: 'u4-steps',
        title: 'Half & Whole Steps',
        summary: 'The smallest distances in music.',
        steps: [
          teach(
            'Half steps',
            'A **half step** (semitone) is the distance from one key to the very next key — black or white — with nothing in between.\n\n**E–F** and **B–C** are natural half steps: there is no black key between them.',
            keyboard(60, 72, [64, 65, 71, 72]),
          ),
          teach(
            'Whole steps',
            'A **whole step** (tone) is two half steps: skip exactly one key. C–D, F–G and E–F♯ are all whole steps.',
            keyboard(60, 72, [60, 62]),
          ),
          drill({ kind: 'halfWhole' }, 8),
        ],
      },
      {
        id: 'u4-accidentals',
        title: 'Sharps, Flats & Naturals',
        summary: 'Raising and lowering notes.',
        steps: [
          teach(
            'Accidentals',
            'A **sharp ♯** raises a note one half step. A **flat ♭** lowers it one half step. A **natural ♮** cancels a sharp or flat.\n\nOn the staff the accidental is written **before** the note, on the same line or space.',
            score('treble', 'F4:h F#4:h B4:h Bb4:h'),
          ),
          teach(
            'They last the whole bar',
            'An accidental applies to every note on that line or space **until the next bar line**. After the bar line it is cancelled automatically.',
            score('treble', 'F#4:q G4:q F#4:q G4:q F4:w', { time: [4, 4] }),
          ),
          drill({ kind: 'accidentalKey', pool: pool('F#4 C#4 G#4 Bb4 Eb4 Ab4 C#5 F#5 Bb3') }, 8),
          drill({ kind: 'keyFind', letters: ['F#', 'C#', 'Bb', 'Eb'] }, 4),
        ],
      },
      {
        id: 'u4-enharmonic',
        title: 'Enharmonic Notes',
        summary: 'One key, two names.',
        steps: [
          teach(
            'Same sound, different spelling',
            'The black key between C and D is both **C♯** and **D♭**. Notes that sound the same but are spelled differently are **enharmonic**.\n\nWhich name is used depends on the key and the direction of the melody — you will learn the rules with scales.',
            keyboard(60, 72, [61]),
          ),
          drill({ kind: 'enharmonic' }, 8),
        ],
      },
    ],
  },

  // ================================================================= UNIT 5
  {
    id: 'u5',
    grade: 'Grade 1',
    title: 'First Sight-Reading',
    description: 'Read by shape: steps, skips and patterns.',
    color: '#C98A0B',
    icon: 'book',
    badge: undefined,
    lessons: [
      {
        id: 'u5-intervallic',
        title: 'Reading by Step & Skip',
        summary: 'The secret of fluent readers.',
        steps: [
          teach(
            'Read the shape, not every letter',
            'Fluent sight-readers rarely name every note. They read the **distance** between notes.\n\n**Step**: line to next space (2nd). **Skip**: line to line or space to space (3rd). **Leap**: anything larger. **Repeat**: same position.',
            score('treble', 'C4:q=start D4:q=step F4:q=skip F4:q=repeat C5:h=leap'),
          ),
          drill({ kind: 'stepSkip', clef: 'treble' }, 8),
          drill({ kind: 'stepSkip', clef: 'bass' }, 4),
        ],
      },
      {
        id: 'u5-position',
        title: 'Five-Finger Position',
        summary: 'Your first sight-reading pieces.',
        steps: [
          teach(
            'C position',
            'Place your right thumb on **middle C** and one finger on each white key up to **G**. Most beginner sight-reading stays inside this **five-finger position**.\n\nIn the next exercise, play each note in order. The cursor waits for you — accuracy first, speed later.',
            score('treble', 'C4:q=1 D4:q=2 E4:q=3 F4:q=4 G4:w=5', { time: [4, 4], final: true }),
          ),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T44, measures: 2, level: 1 }, 3),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T34, measures: 2, level: 1 }, 2),
        ],
      },
      {
        id: 'u5-checklist',
        title: 'The 30-Second Scan',
        summary: 'What to check before you play.',
        steps: [
          teach(
            'Scan before you play',
            'Examiners give 30 seconds to prepare. Use them with a checklist:\n\n**1. Key** — any sharps or flats?\n**2. Time** — what is the meter?\n**3. Range** — highest and lowest notes; where do hands go?\n**4. Rhythm** — tap or count the trickiest bar.\n**5. Patterns** — scales, repeats, sequences.',
          ),
          teach(
            'Keep going',
            'The golden rule of sight-reading: **never stop**. A wrong note is less damaging than a broken pulse. Keep your eyes moving **one note ahead** of what you are playing.',
          ),
          drill({ kind: 'mcq', bank: [
            { q: 'What should you check first when you see a new piece?', a: 'Key and time signature', wrong: ['The title', 'The last note', 'The page number'], explain: 'Key and time signature shape every note and rhythm that follows.' },
            { q: 'You play a wrong note while sight-reading. What should you do?', a: 'Keep going in time', wrong: ['Stop and fix it', 'Start again from the beginning', 'Slow down a lot'], explain: 'Keeping the pulse matters more than any single note.' },
            { q: 'Where should your eyes be while playing?', a: 'Slightly ahead of the note you play', wrong: ['On your hands', 'Exactly on the note you play', 'On the last bar'], explain: 'Reading ahead gives your brain time to prepare.' },
          ] }, 3),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T44, measures: 4, level: 1 }, 2),
        ],
      },
      {
        id: 'u5-bass-reading',
        title: 'Left-Hand Reading',
        summary: 'Sight-reading in the bass clef.',
        steps: [
          teach(
            'Bass C position',
            'Put your left-hand **fifth finger on low C** (second space) and your thumb on **G**. Read by steps and skips just as in treble.',
            score('bass', 'C3:q=5 D3:q=4 E3:q=3 F3:q=2 G3:w=1', { time: [4, 4], final: true }),
          ),
          drill({ kind: 'sightRead', clef: 'bass', keyFifths: 0, time: T44, measures: 2, level: 1 }, 3),
        ],
      },
    ],
  },

  // ================================================================= UNIT 6
  {
    id: 'u6',
    grade: 'Grade 2',
    title: 'Scales & Key Signatures',
    description: 'Major and minor keys, and the circle of fifths.',
    color: '#B4398C',
    icon: 'key',
    lessons: [
      {
        id: 'u6-major',
        title: 'The Major Scale',
        summary: 'W W H W W W H.',
        steps: [
          teach(
            'A pattern of steps',
            'A **major scale** is eight notes, one of each letter, following the pattern:\n\n**W – W – H – W – W – W – H**\n\nC major uses only white keys because E–F and B–C are the natural half steps.',
            score('treble', 'C4:q=C D4:q=W E4:q=W F4:q=H G4:q=W A4:q=W B4:q=W C5:q=H', { playable: true, bpm: 90 }),
          ),
          teach(
            'Scale degrees',
            'Each note of a scale has a number and a name: **1 tonic**, **2 supertonic**, **3 mediant**, **4 subdominant**, **5 dominant**, **6 submediant**, **7 leading tone**.\n\nThe tonic is "home"; the dominant is the strongest pull back to it.',
          ),
          drill({ kind: 'scaleDegree', fifths: [0] }, 4),
        ],
      },
      {
        id: 'u6-sharp-keys',
        title: 'Sharp Keys',
        summary: 'G, D and A major.',
        steps: [
          teach(
            'Why G major needs F♯',
            'Start the W-W-H pattern on **G** and you need **F♯** to make the last step a half step. Instead of writing ♯ every time, we put it at the start of each line as a **key signature**.',
            score('treble', 'G4:q A4:q B4:q C5:q D5:q E5:q F#5:q G5:q', { key: 1 }),
          ),
          teach(
            'Order of sharps',
            'Sharps always appear in the order **F C G D A E B** — "**F**ather **C**harles **G**oes **D**own **A**nd **E**nds **B**attle".\n\nShortcut: the major key is a **half step above the last sharp**. Last sharp C♯ → D major.',
            score('treble', 'r:w', { key: 3, playable: false }),
          ),
          drill({ kind: 'keySig', clef: 'treble', maxFifths: 3, mode: 'major', sharpsOnly: true }, 6),
          drill({ kind: 'scaleDegree', fifths: [1, 2, 3] }, 4),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 1, time: T44, measures: 2, level: 2 }, 2),
        ],
      },
      {
        id: 'u6-flat-keys',
        title: 'Flat Keys',
        summary: 'F, B♭ and E♭ major.',
        steps: [
          teach(
            'Order of flats',
            'Flats appear in the order **B E A D G C F** — the order of sharps backwards. "**B**attle **E**nds **A**nd **D**own **G**oes **C**harles’ **F**ather".\n\nShortcut: the major key is the **second-to-last flat**. One flat (B♭) is simply **F major**.',
            score('treble', 'r:w', { key: -3, playable: false }),
          ),
          drill({ kind: 'keySig', clef: 'treble', maxFifths: 3, mode: 'major', flatsOnly: true }, 6),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: -1, time: T34, measures: 2, level: 2 }, 2),
        ],
      },
      {
        id: 'u6-circle',
        title: 'The Circle of Fifths',
        summary: 'Every key, perfectly ordered.',
        steps: [
          teach(
            'Up a fifth, add a sharp',
            'Starting from C, each key a **perfect 5th higher** adds one sharp: C → G → D → A → E → B → F♯.\n\nEach key a 5th **lower** adds a flat: C → F → B♭ → E♭ → A♭ → D♭ → G♭.\n\nArranged in a circle, this map shows how closely keys are related.',
          ),
          drill({ kind: 'keySig', clef: 'treble', maxFifths: 5, mode: 'major' }, 8),
          drill({ kind: 'keySig', clef: 'bass', maxFifths: 4, mode: 'major' }, 4),
        ],
      },
      {
        id: 'u6-minor',
        title: 'Minor Keys',
        summary: 'Relative minors and the harmonic minor.',
        steps: [
          teach(
            'Relative minor',
            'Every major key shares its key signature with a **relative minor**, found on the **6th degree** (three half steps down). C major ↔ **A minor**; G major ↔ **E minor**.',
            score('treble', 'A4:q B4:q C5:q D5:q E5:q F5:q G5:q A5:q', { playable: true }),
          ),
          teach(
            'Harmonic minor',
            'The **harmonic minor** raises the 7th degree by a half step, creating a strong leading tone. In A minor that is **G♯** — written as an accidental, never in the key signature.',
            score('treble', 'A4:q B4:q C5:q D5:q E5:q F5:q G#5:q A5:q', { playable: true }),
          ),
          drill({ kind: 'keySig', clef: 'treble', maxFifths: 3, mode: 'minor' }, 6),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T44, measures: 2, level: 2, mode: 'minor' }, 2),
        ],
      },
    ],
  },

  // ================================================================= UNIT 7
  {
    id: 'u7',
    grade: 'Grade 2',
    title: 'Intervals',
    description: 'Measure the distance between any two notes.',
    color: '#0E9AA7',
    icon: 'stack',
    lessons: [
      {
        id: 'u7-numbers',
        title: 'Interval Numbers',
        summary: 'Count the letters.',
        steps: [
          teach(
            'Counting intervals',
            'An **interval** is the distance between two notes. To find its **number**, count every letter name from the lower note to the upper, **including both**. C up to E = C-D-E = a **3rd**.\n\nOn the staff: odd numbers (3rd, 5th, 7th) are line-to-line or space-to-space.',
            score('treble', 'C4+D4:w=2nd C4+E4:w=3rd C4+F4:w=4th C4+G4:w=5th C4+A4:w=6th C4+C5:w=8ve'),
          ),
          drill({ kind: 'intervalNumber', clef: 'treble', max: 5 }, 8),
          drill({ kind: 'intervalNumber', clef: 'treble', max: 8 }, 6),
        ],
      },
      {
        id: 'u7-major-perfect',
        title: 'Major & Perfect',
        summary: 'Measuring from the major scale.',
        steps: [
          teach(
            'Quality',
            'Intervals also have a **quality**. Measured from the tonic of a major scale, the 2nd, 3rd, 6th and 7th are **major**; the unison, 4th, 5th and octave are **perfect**.\n\nM2 = 2 half steps · M3 = 4 · P4 = 5 · P5 = 7 · M6 = 9 · M7 = 11 · P8 = 12.',
            score('treble', 'C4+D4:w=M2 C4+E4:w=M3 C4+F4:w=P4 C4+G4:w=P5 C4+A4:w=M6 C4+B4:w=M7'),
          ),
          drill({ kind: 'intervalQuality', clef: 'treble', set: ['M2', 'M3', 'P4', 'P5', 'M6', 'M7', 'P8'] }, 8),
        ],
      },
      {
        id: 'u7-minor-aug-dim',
        title: 'Minor, Augmented, Diminished',
        summary: 'Shrinking and stretching intervals.',
        steps: [
          teach(
            'Changing quality',
            'Make a **major** interval one half step smaller and it becomes **minor** (C–E♭ = m3). Smaller again: **diminished**.\n\nMake a **perfect** interval one half step larger: **augmented** (C–F♯ = A4); smaller: **diminished** (C–G♭ = d5). The A4/d5 is the famous **tritone**.',
            score('treble', 'C4+Eb4:w=m3 C4+Ab4:w=m6 C4+F#4:w=A4 C4+Gb4:w=d5'),
          ),
          drill({ kind: 'intervalQuality', clef: 'treble', set: ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7'] }, 10),
        ],
      },
      {
        id: 'u7-ear',
        title: 'Hearing Intervals',
        summary: 'Recognise intervals by ear.',
        steps: [
          teach(
            'Reference songs',
            'Musicians link each interval to a familiar melody:\n\n**M2** "Happy Birthday" · **M3** "When the Saints" · **P4** "Here Comes the Bride" · **P5** "Twinkle Twinkle" · **P8** "Somewhere Over the Rainbow".\n\nHearing intervals makes you a better sight-reader: you begin to *hear* the page before you play it.',
          ),
          drill({ kind: 'earInterval', set: ['M2', 'M3', 'P5', 'P8'] }, 8),
          drill({ kind: 'earInterval', set: ['m3', 'M3', 'P4', 'P5', 'M6'] }, 6),
        ],
      },
    ],
  },

  // ================================================================= UNIT 8
  {
    id: 'u8',
    grade: 'Grade 3',
    title: 'Chords & Harmony',
    description: 'Triads, inversions, sevenths and Roman numerals.',
    color: '#7A4DE0',
    icon: 'waveform',
    lessons: [
      {
        id: 'u8-triads',
        title: 'Building Triads',
        summary: 'Stacking thirds.',
        steps: [
          teach(
            'Three notes in thirds',
            'A **triad** is three notes stacked in 3rds: the **root**, the **3rd** and the **5th**. On the staff a root-position triad looks like a snowman: **line-line-line** or **space-space-space**.',
            score('treble', 'C4+E4+G4:w=C F4+A4+C5:w=F G4+B4+D5:w=G'),
          ),
          teach(
            'Four qualities',
            '**Major**: M3 + m3 — bright.\n**Minor**: m3 + M3 — darker.\n**Diminished**: m3 + m3 — tense.\n**Augmented**: M3 + M3 — unresolved.',
            score('treble', 'C4+E4+G4:w=Major C4+Eb4+G4:w=Minor C4+Eb4+Gb4:w=Dim C4+E4+G#4:w=Aug'),
          ),
          drill({ kind: 'chordQuality', clef: 'treble', qualities: ['major', 'minor'] }, 6),
          drill({ kind: 'chordName', clef: 'treble', roots: pool('C4 D4 E4 F4 G4 A4'), qualities: ['major', 'minor'] }, 6),
          drill({ kind: 'earChord', qualities: ['major', 'minor'] }, 6),
        ],
      },
      {
        id: 'u8-dim-aug',
        title: 'Diminished & Augmented',
        summary: 'The colourful triads.',
        steps: [
          teach(
            'Tension chords',
            'Diminished and augmented triads are less stable. The **diminished** triad occurs naturally on the 7th degree of a major key (B–D–F in C), where it pulls strongly towards the tonic.',
            score('treble', 'B4+D5+F5:w=B° C5+E5+G5:w=C'),
          ),
          drill({ kind: 'chordQuality', clef: 'treble', qualities: ['major', 'minor', 'diminished', 'augmented'] }, 8),
          drill({ kind: 'earChord', qualities: ['major', 'minor', 'diminished', 'augmented'] }, 6),
        ],
      },
      {
        id: 'u8-inversions',
        title: 'Inversions',
        summary: 'Same chord, different bass.',
        steps: [
          teach(
            'Rearranging the chord',
            'Move the root up an octave and the chord is **inverted**.\n\n**Root position**: root at the bottom.\n**1st inversion**: 3rd at the bottom.\n**2nd inversion**: 5th at the bottom.\n\nThe chord name does not change — only the bass note.',
            score('treble', 'C4+E4+G4:w=Root E4+G4+C5:w=1st G4+C5+E5:w=2nd'),
          ),
          drill({ kind: 'inversion', clef: 'treble' }, 8),
        ],
      },
      {
        id: 'u8-roman',
        title: 'Roman Numerals',
        summary: 'Chords that belong to a key.',
        steps: [
          teach(
            'Diatonic chords',
            'Build a triad on every degree of a major scale and you get its **diatonic chords**, named with Roman numerals:\n\n**I  ii  iii  IV  V  vi  vii°**\n\nUppercase = major, lowercase = minor, ° = diminished. **I, IV and V** are the primary chords — thousands of songs use only these three.',
            score('treble', 'C4+E4+G4:w=I D4+F4+A4:w=ii E4+G4+B4:w=iii F4+A4+C5:w=IV G4+B4+D5:w=V A4+C5+E5:w=vi B4+D5+F5:w=vii°'),
          ),
          drill({ kind: 'roman', fifths: [0] }, 6),
          drill({ kind: 'roman', fifths: [1, -1, 2] }, 4),
        ],
      },
      {
        id: 'u8-sevenths',
        title: 'Seventh Chords',
        summary: 'Adding a fourth note.',
        steps: [
          teach(
            'Four-note chords',
            'Add another 3rd on top of a triad and you get a **seventh chord**.\n\n**Major 7th** (Cmaj7): major triad + M7 — lush.\n**Dominant 7th** (G7): major triad + m7 — built on V, pulls home.\n**Minor 7th** (Dm7): minor triad + m7 — mellow.',
            score('treble', 'C4+E4+G4+B4:w=Cmaj7 G4+B4+D5+F5:w=G7 D4+F4+A4+C5:w=Dm7'),
          ),
          drill({ kind: 'chordQuality', clef: 'treble', qualities: ['maj7', 'dom7', 'min7', 'm7b5'] }, 6),
          drill({ kind: 'earChord', qualities: ['maj7', 'dom7', 'min7'] }, 4),
        ],
      },
    ],
  },

  // ================================================================= UNIT 9
  {
    id: 'u9',
    grade: 'Grade 3',
    title: 'Expression & Navigation',
    description: 'Dynamics, articulation, tempo and road-map signs.',
    color: '#E0384B',
    icon: 'sparkles',
    lessons: [
      {
        id: 'u9-dynamics',
        title: 'Dynamics',
        summary: 'From pianissimo to fortissimo.',
        steps: [
          teach(
            'Loud and soft',
            'Dynamics use Italian words abbreviated in bold italics:\n\n**pp** pianissimo · **p** piano · **mp** mezzo piano · **mf** mezzo forte · **f** forte · **ff** fortissimo.\n\n**Crescendo** (<) means gradually louder; **diminuendo** (>) gradually softer.',
            score('treble', 'C5:q E5:q G5:h', { dynamic: 'p' }),
          ),
          drill({ kind: 'symbol', set: 'dynamics' }, 7),
        ],
      },
      {
        id: 'u9-articulation',
        title: 'Articulation',
        summary: 'How each note is played.',
        steps: [
          teach(
            'Touch and attack',
            '**Staccato** (dot): short and detached. **Accent** (>): emphasised. **Tenuto** (line): full length, slightly stressed. **Fermata**: hold longer than written.\n\nA **slur** over different notes means play them smoothly — **legato**.',
            score('treble', 'G4:q^s G4:q^a G4:q^t G4:q^f'),
          ),
          drill({ kind: 'symbol', set: 'articulation' }, 6),
        ],
      },
      {
        id: 'u9-tempo',
        title: 'Tempo Terms',
        summary: 'Largo to Presto.',
        steps: [
          teach(
            'Speed in Italian',
            'From slowest to fastest: **Largo · Adagio · Andante · Moderato · Allegro · Presto**.\n\nChanges: **ritardando** (slowing), **accelerando** (speeding up), **a tempo** (back to the original speed). A metronome mark like ♩ = 96 gives an exact speed.',
          ),
          drill({ kind: 'symbol', set: 'tempo' }, 8),
        ],
      },
      {
        id: 'u9-navigation',
        title: 'Repeats & Road Maps',
        summary: 'D.C., D.S., Coda and Fine.',
        steps: [
          teach(
            'Following the map',
            '**Repeat signs** send you back to the start repeat. **1st and 2nd endings** change the last bars on the repeat.\n\n**D.C. al Fine**: back to the beginning, stop at *Fine*. **D.S. al Coda**: back to the sign 𝄋, then at "To Coda" jump to the **Coda** 𝄌.',
          ),
          drill({ kind: 'symbol', set: 'navigation' }, 6),
        ],
      },
    ],
  },

  // ================================================================= UNIT 10
  {
    id: 'u10',
    grade: 'Grade 4',
    title: 'Intermediate Sight-Reading',
    description: 'Keys, rhythm and patterns at sight.',
    color: '#C98A0B',
    icon: 'target',
    badge: undefined,
    lessons: [
      {
        id: 'u10-keys',
        title: 'Reading in Keys',
        summary: 'Remember the key signature.',
        steps: [
          teach(
            'Think in the key',
            'The most common sight-reading error is forgetting the key signature. Before you play, **name the sharps or flats aloud** and find each one in the piece.\n\nBetter still, think "G major" and let your hand fall into the G major scale shape.',
          ),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 1, time: T44, measures: 4, level: 2 }, 2),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: -1, time: T44, measures: 4, level: 2 }, 2),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 2, time: T34, measures: 4, level: 3 }, 1),
        ],
      },
      {
        id: 'u10-rhythm',
        title: 'Rhythm at Sight',
        summary: 'Dotted rhythms and eighths.',
        steps: [
          teach(
            'Rhythm first',
            'If you can only fix one thing, fix the rhythm. Teachers often say: **"right rhythm, wrong note"** beats "right note, wrong rhythm".\n\nCount subdivisions ("1 & 2 &") through dotted notes so the short note lands on its "&".',
          ),
          drill({ kind: 'rhythmTap', time: T44, level: 4, measures: 2, bpm: 72 }, 3),
          drill({ kind: 'rhythmTap', time: T34, level: 4, measures: 2, bpm: 80 }, 2),
        ],
      },
      {
        id: 'u10-bass',
        title: 'Bass-Clef Melodies',
        summary: 'Wider ranges in the left hand.',
        steps: [
          drill({ kind: 'noteName', clef: 'bass', pool: BASS_ALL }, 8),
          drill({ kind: 'sightRead', clef: 'bass', keyFifths: 0, time: T44, measures: 4, level: 2 }, 2),
          drill({ kind: 'sightRead', clef: 'bass', keyFifths: 1, time: T34, measures: 4, level: 3 }, 1),
        ],
      },
      {
        id: 'u10-chunking',
        title: 'Chunking Patterns',
        summary: 'See scales and chords, not notes.',
        steps: [
          teach(
            'Patterns everywhere',
            'Advanced readers see **chunks**: a scale run, a broken chord, a repeated motif or a **sequence** (the same shape moved up or down).\n\nThis bar is not six separate notes — it is a C major broken chord going up and back down.',
            score('treble', 'C4:8 E4:8 G4:8 C5:8 G4:8 E4:8 C4:q', { time: [4, 4], playable: true }),
          ),
          drill({ kind: 'intervalNumber', clef: 'treble', max: 8 }, 6),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T44, measures: 4, level: 3 }, 2),
        ],
      },
    ],
  },

  // ================================================================= UNIT 11
  {
    id: 'u11',
    grade: 'Songwriting',
    title: 'Songwriting & Composition',
    description: 'Write melodies, harmonise them and shape a song.',
    color: '#159E63',
    icon: 'pencil',
    lessons: [
      {
        id: 'u11-melody',
        title: 'Writing a Melody',
        summary: 'Contour, steps and a climax.',
        steps: [
          teach(
            'What makes a melody singable',
            'Great melodies are mostly **stepwise**, with occasional **leaps** for drama. After a leap, melodies usually step back the other way to balance it.\n\nGive your melody **one high point** (the climax), usually about two-thirds of the way through.',
            score('treble', 'C4:q D4:q E4:q G4:q A4:h G4:q E4:q F4:q E4:q D4:q B3:q C4:w', { time: [4, 4], final: true }),
          ),
          teach(
            'Ending at home',
            'A melody sounds finished when it ends on the **tonic** (do), usually approached by step from above (re→do) or below (ti→do).',
          ),
          drill({ kind: 'bestEnding', fifths: [0, 1, -1] }, 5),
          drill({ kind: 'stepSkip', clef: 'treble' }, 4),
        ],
      },
      {
        id: 'u11-cadences',
        title: 'Cadences',
        summary: 'Musical punctuation.',
        steps: [
          teach(
            'Endings of phrases',
            'A **cadence** is a harmonic punctuation mark:\n\n**Perfect (authentic)** V–I: a full stop.\n**Plagal** IV–I: the "Amen".\n**Imperfect (half)** ends on V: a comma or question.\n**Interrupted (deceptive)** V–vi: a surprise.',
            score('treble', 'C4+E4+G4:h=I B3+D4+G4:h=V C4+E4+G4:h=I', { playable: true }),
          ),
          drill({ kind: 'cadence' }, 6),
        ],
      },
      {
        id: 'u11-progressions',
        title: 'Chord Progressions',
        summary: 'The building blocks of songs.',
        steps: [
          teach(
            'Progressions that work',
            '**I–V–vi–IV**: the "four-chord song" behind countless pop hits.\n**I–IV–V–I**: folk, rock and hymns.\n**ii–V–I**: the heart of jazz.\n**12-bar blues**: I-I-I-I · IV-IV-I-I · V-IV-I-I.\n\nChords whose roots move by 4th or 5th (V→I, ii→V) sound especially strong.',
          ),
          drill({ kind: 'progression', fifths: [0, 1, -1, 2] }, 6),
          drill({ kind: 'roman', fifths: [0, 1] }, 4),
        ],
      },
      {
        id: 'u11-form',
        title: 'Song Form',
        summary: 'Verse, chorus, bridge.',
        steps: [
          teach(
            'The architecture of a song',
            'Songs balance **repetition** and **contrast**.\n\n**Verse**: tells the story; melody repeats, lyrics change.\n**Chorus**: the hook — same lyrics each time, usually higher and more energetic.\n**Pre-chorus**: builds tension into the chorus.\n**Bridge**: a contrast section, often new chords, before a final chorus.\n\nClassic forms: **AABA** (32-bar standards) and **Verse–Chorus–Verse–Chorus–Bridge–Chorus**.',
          ),
          drill({ kind: 'mcq', bank: [
            { q: 'Which section usually repeats the same lyrics every time?', a: 'Chorus', wrong: ['Verse', 'Intro', 'Bridge'], explain: 'The chorus carries the hook and title, repeated so listeners remember it.' },
            { q: 'What is the main job of a bridge?', a: 'Provide contrast before the final chorus', wrong: ['Introduce the singer', 'Repeat the verse exactly', 'End the song'], explain: 'The bridge refreshes the ear so the last chorus feels like a return.' },
            { q: 'In AABA form, how many times is the A section heard?', a: 'Three', wrong: ['Two', 'Four', 'One'], explain: 'A-A-B-A: three A sections around one contrasting B.' },
            { q: 'Which section most often tells the story with changing lyrics?', a: 'Verse', wrong: ['Chorus', 'Outro', 'Hook'], explain: 'Verses keep the melody but move the story forward.' },
            { q: 'A pre-chorus is designed to…', a: 'Build tension into the chorus', wrong: ['Replace the chorus', 'End the song', 'Slow the tempo down'], explain: 'It lifts the energy so the chorus lands with impact.' },
          ] }, 5),
        ],
      },
      {
        id: 'u11-lyrics',
        title: 'Words & Music',
        summary: 'Prosody: making lyrics fit.',
        steps: [
          teach(
            'Stressed syllables on strong beats',
            'Say your lyric aloud and mark the **stressed syllables**: "to-**MOR**-row", "**MU**-sic". Place stresses on **strong beats** (beat 1 and 3 in 4/4) and the words will sound natural. This is called **prosody**.\n\nLong vowels ("day", "fly", "home") are easiest to sing on long, high notes.',
            score('treble', 'r:h r:8 G4:8=to C5:q=MOR B4:q.=row A4:8 G4:q=MU E4:q=sic', { time: [4, 4] }),
          ),
          drill({ kind: 'mcq', bank: [
            { q: 'Where should the stressed syllable "MOR" of "tomorrow" fall in 4/4?', a: 'On a strong beat, like beat 1', wrong: ['On a weak off-beat', 'On a rest', 'It does not matter'], explain: 'Stressed syllables belong on strong beats so the words sound natural.' },
            { q: 'Which word is easiest to hold on a long high note?', a: 'Fly', wrong: ['Stop', 'Kick', 'Bit'], explain: 'Open, long vowels sustain; short closed syllables do not.' },
            { q: 'Matching word stress to musical stress is called…', a: 'Prosody', wrong: ['Harmony', 'Syncopation', 'Modulation'], explain: 'Good prosody makes lyrics feel inevitable.' },
          ] }, 3),
        ],
      },
      {
        id: 'u11-first-song',
        title: 'Write Your First Song',
        summary: 'Use the Compose studio.',
        steps: [
          teach(
            'Your turn',
            'Open the **Compose** tab and write an 8-bar melody:\n\n**1.** Choose a key (start with C major) and 4/4.\n**2.** Bars 1–4: a phrase ending on 2 or 5 (a question).\n**3.** Bars 5–8: answer it, ending on the tonic.\n**4.** Keep it mostly stepwise; one leap to your climax.\n**5.** Play it back, listen, revise. Save it to your library.',
          ),
          drill({ kind: 'bestEnding', fifths: [0, 1, -1, 2] }, 3),
          drill({ kind: 'progression', fifths: [0] }, 2),
        ],
      },
    ],
  },

  // ================================================================= UNIT 12
  {
    id: 'u12',
    grade: 'Grade 5+',
    title: 'Advanced Reading',
    description: 'Compound time, alto clef, modes and more.',
    color: '#14162B',
    icon: 'trophy',
    lessons: [
      {
        id: 'u12-compound',
        title: 'Compound Time: 6/8',
        summary: 'Beats that divide into three.',
        steps: [
          teach(
            'Two big beats',
            'In **6/8** there are six eighth notes per bar, grouped in **two dotted-quarter beats**. Count "**1** 2 3 **4** 5 6" or feel two lilting pulses.\n\n6/8 gives jigs, barcarolles and many ballads their rocking feel.',
            score('treble', 'B4:8 B4:8 B4:8 B4:8 B4:8 B4:8 B4:q. B4:q.', { time: [6, 8], playable: true, bpm: 140 }),
          ),
          drill({ kind: 'rhythmTap', time: T68, level: 3, measures: 2, bpm: 120 }, 3),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T68, measures: 2, level: 3 }, 2),
        ],
      },
      {
        id: 'u12-syncopation',
        title: 'Syncopation & Sixteenths',
        summary: 'Off-beat accents and faster values.',
        steps: [
          teach(
            'Against the beat',
            '**Syncopation** places emphasis on weak beats or off-beats — the "8 q 8" pattern lands its longest note on the "&".\n\n**Sixteenth notes** (semiquavers) divide the beat into four: "1 e & a".',
            score('treble', 'B4:8 B4:q B4:8 B4:16 B4:16 B4:16 B4:16 B4:q', { time: [4, 4], bpm: 70 }),
          ),
          drill({ kind: 'rhythmTap', time: T44, level: 5, measures: 2, bpm: 66 }, 4),
        ],
      },
      {
        id: 'u12-alto',
        title: 'The Alto (C) Clef',
        summary: 'The viola reads from the middle.',
        steps: [
          teach(
            'Middle C on the middle line',
            'The **alto clef** centres on the **middle line**, which is **middle C**. It is used by the viola and appears in score study and harmony exams.\n\nLines from bottom: **F A C E G**. Spaces: **G B D F**.',
            score('alto', 'F3:q A3:q C4:q E4:q G4:q'),
          ),
          drill({ kind: 'noteName', clef: 'alto', pool: pool('F3 G3 A3 B3 C4 D4 E4 F4 G4') }, 10),
        ],
      },
      {
        id: 'u12-modes',
        title: 'Modes',
        summary: 'Dorian, Mixolydian and friends.',
        steps: [
          teach(
            'Seven colours of the scale',
            'Play C major from a different starting note and you get a **mode**:\n\n**Dorian** (D–D): minor with a bright 6th — folk, funk.\n**Phrygian** (E–E): dark ♭2 — flamenco.\n**Lydian** (F–F): dreamy ♯4 — film music.\n**Mixolydian** (G–G): major with ♭7 — rock and blues.\n**Aeolian** (A–A): natural minor. **Locrian** (B–B): unstable.',
            score('treble', 'D4:q E4:q F4:q G4:q A4:q B4:q C5:q D5:q', { playable: true }),
          ),
          drill({ kind: 'mcq', bank: [
            { q: 'Which mode is major with a lowered 7th?', a: 'Mixolydian', wrong: ['Dorian', 'Lydian', 'Phrygian'], explain: 'Mixolydian = major scale with ♭7 (G to G on white keys).' },
            { q: 'Which mode is minor with a raised 6th?', a: 'Dorian', wrong: ['Aeolian', 'Phrygian', 'Locrian'], explain: 'Dorian = natural minor with ♮6 (D to D on white keys).' },
            { q: 'Which mode has a raised 4th?', a: 'Lydian', wrong: ['Mixolydian', 'Ionian', 'Dorian'], explain: 'Lydian = major with ♯4 (F to F on white keys).' },
            { q: 'Playing only white keys from E to E gives which mode?', a: 'Phrygian', wrong: ['Dorian', 'Locrian', 'Lydian'], explain: 'E–E has a half step from 1 to 2: the Phrygian ♭2.' },
            { q: 'Which mode is the same as the natural minor scale?', a: 'Aeolian', wrong: ['Dorian', 'Ionian', 'Locrian'], explain: 'Aeolian (A–A) is the natural minor.' },
          ] }, 5),
        ],
      },
      {
        id: 'u12-transposition',
        title: 'Transposition',
        summary: 'Moving music to a new key.',
        steps: [
          teach(
            'Same tune, new key',
            'To **transpose**, move every note by the same interval and change the key signature to match. "Twinkle" in C (C C G G) up a major 2nd becomes D D A A in D major.\n\nSingers transpose to fit their range; clarinet and trumpet parts are written transposed.',
            score('treble', 'C4:q C4:q G4:q G4:q A4:q A4:q G4:h', { time: [4, 4], playable: true }),
          ),
          drill({ kind: 'mcq', bank: [
            { q: 'Transpose C–E–G up a major 2nd.', a: 'D–F♯–A', wrong: ['D–F–A', 'E–G–B', 'C♯–E♯–G♯'], explain: 'Each note moves up a whole step; E up a M2 is F♯.' },
            { q: 'Transpose G–B–D down a perfect 5th.', a: 'C–E–G', wrong: ['D–F♯–A', 'F–A–C', 'C–E♭–G'], explain: 'G down a P5 is C; the chord stays major.' },
            { q: 'A melody in G major is transposed up a perfect 4th. The new key is…', a: 'C major', wrong: ['D major', 'F major', 'A major'], explain: 'G up a P4 = C.' },
            { q: 'Transpose F–A–C up a major 3rd.', a: 'A–C♯–E', wrong: ['A–C–E', 'G–B–D', 'B♭–D–F'], explain: 'Every note up 4 half steps; the chord stays major.' },
          ] }, 4),
        ],
      },
      {
        id: 'u12-grand-reading',
        title: 'Advanced Sight-Reading',
        summary: 'More keys, more notes, more speed.',
        steps: [
          teach(
            'Reading like a professional',
            'Concert pianists read in big chunks: a scale, a chord, a cadence. Combine everything — landmarks, intervals, keys, rhythm and patterns — and keep your eyes a bar ahead.\n\nPractise a little every day: sight-reading improves with **volume**, not difficulty.',
          ),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 3, time: T44, measures: 4, level: 4 }, 1),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: -2, time: T34, measures: 4, level: 4 }, 1),
          drill({ kind: 'sightRead', clef: 'bass', keyFifths: -1, time: T44, measures: 4, level: 4 }, 1),
          drill({ kind: 'sightRead', clef: 'treble', keyFifths: 0, time: T44, measures: 4, level: 5, mode: 'minor' }, 1),
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------- lookups

export const ALL_LESSONS: (Lesson & { unit: Unit; index: number })[] = COURSE.flatMap((unit) =>
  unit.lessons.map((l, index) => ({ ...l, unit, index })),
);

export function findLesson(id: string) {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function lessonCount(): number {
  return ALL_LESSONS.length;
}

/**
 * Unlock rules: lessons unlock in order inside the course; placement
 * (onboarding experience) opens the first units for returning readers.
 */
export function isLessonUnlocked(id: string, completed: Record<string, unknown>, experience: 'new' | 'some' | 'reader'): boolean {
  const idx = ALL_LESSONS.findIndex((l) => l.id === id);
  if (idx <= 0) return true;
  const lesson = ALL_LESSONS[idx];
  const unitIdx = COURSE.indexOf(lesson.unit);
  const placed = experience === 'reader' ? 6 : experience === 'some' ? 3 : 0;
  if (unitIdx < placed) return true;
  if (lesson.index === 0 && unitIdx <= placed) return true;
  return !!completed[ALL_LESSONS[idx - 1].id];
}

export function nextLesson(completed: Record<string, unknown>, experience: 'new' | 'some' | 'reader') {
  return ALL_LESSONS.find((l) => !completed[l.id] && isLessonUnlocked(l.id, completed, experience)) ?? ALL_LESSONS[ALL_LESSONS.length - 1];
}

export function unitProgress(unit: Unit, completed: Record<string, unknown>): number {
  const done = unit.lessons.filter((l) => completed[l.id]).length;
  return done / unit.lessons.length;
}
