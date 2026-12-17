/**
 * Question generators. Each ExerciseSpec describes a skill; `generate`
 * produces a fresh, randomized Question for it, including a short teaching
 * explanation shown when the learner gets it wrong.
 */
import { G } from '@/notation/glyphs';
import { generateMelody, generateRhythm, rhythmMeasure } from '@/theory/generate';
import {
  CHORD_LABEL,
  type ChordQuality,
  chord,
  chordSymbol,
  diatonicTriad,
  intervalAbove,
  intervalBetween,
  intervalName,
  intervalNumberName,
  type IntervalQuality,
  keyName,
  scale,
  tonicOf,
} from '@/theory/harmony';
import {
  type Clef,
  diatonic,
  fromDiatonic,
  fromMidi,
  fullName,
  isBlackKey,
  LETTERS,
  letterName,
  midi,
  type NamingSystem,
  p,
  type Pitch,
  pitchKey,
  staffPosition,
} from '@/theory/pitch';
import { pick, randInt, sampleWith, shuffle } from '@/theory/random';
import { DURATION_BEATS, DURATION_NAMES, type DurationType, measureBeats, REST_NAMES, type ScoreNote, type ScoreSpec, type TimeSignature } from '@/theory/rhythm';

import type { Choice, ExerciseSpec, Mcq, Question } from './types';

let counter = 0;
const uid = () => `q${Date.now().toString(36)}${(counter++).toString(36)}`;

export interface GenContext {
  naming: NamingSystem;
  british: boolean;
}

// ---------------------------------------------------------------- helpers

const ORD = ['bottom line', '1st space', '2nd line', '2nd space', 'middle line', '3rd space', '4th line', 'top space', 'top line'];

export function positionWords(pos: number): string {
  if (pos >= 0 && pos <= 8) return pos % 2 === 0 ? `on the ${ORD[pos]}` : `in the ${ORD[pos].replace('top space', '4th space')}`;
  if (pos === -1) return 'just below the staff';
  if (pos === 9) return 'just above the staff';
  if (pos < 0) {
    const n = Math.floor(-pos / 2);
    return pos % 2 === 0 ? `on ledger line ${n} below the staff` : `below ledger line ${n} under the staff`;
  }
  const n = Math.floor((pos - 8) / 2);
  return pos % 2 === 0 ? `on ledger line ${n} above the staff` : `above ledger line ${n} over the staff`;
}

const MNEMONIC: Record<Clef, { lines: string; spaces: string }> = {
  treble: { lines: 'Lines E-G-B-D-F: "Every Good Boy Does Fine".', spaces: 'Spaces spell F-A-C-E.' },
  bass: { lines: 'Lines G-B-D-F-A: "Good Boys Do Fine Always".', spaces: 'Spaces A-C-E-G: "All Cows Eat Grass".' },
  alto: { lines: 'Lines F-A-C-E-G; the middle line is middle C.', spaces: 'Spaces G-B-D-F.' },
};

function clefFor(pt: Pitch, clef: Clef | 'grand'): Clef {
  if (clef !== 'grand') return clef;
  return midi(pt) >= 60 ? 'treble' : 'bass';
}

function explainNote(pt: Pitch, clef: Clef | 'grand', naming: NamingSystem): string {
  const c = clefFor(pt, clef);
  const pos = staffPosition(pt, c);
  const base = `${fullName(pt, naming)} sits ${positionWords(pos)} of the ${c} staff.`;
  if (pos >= 0 && pos <= 8) return `${base} ${pos % 2 === 0 ? MNEMONIC[c].lines : MNEMONIC[c].spaces}`;
  if (midi(pt) === 60) return `${base} Middle C sits on its own ledger line between the two staves.`;
  return `${base} Count up or down by step (line, space, line…) from the nearest note you know.`;
}

function letterChoices(naming: NamingSystem): Choice[] {
  return LETTERS.map((l, i) => ({ id: l, label: letterName({ step: i as Pitch['step'], alter: 0, octave: 4 }, naming) }));
}

function singleNote(pt: Pitch, clef: Clef | 'grand', duration: DurationType = 'w', keyFifths = 0): ScoreSpec {
  return { clef, keyFifths, notes: [{ pitches: [pt], duration }] };
}

/** Keyboard range covering a set of midi notes with a little context. */
export function rangeFor(midis: number[], minWhites = 8): [number, number] {
  let lo = Math.min(...midis);
  let hi = Math.max(...midis);
  if (isBlackKey(lo)) lo -= 1;
  if (isBlackKey(hi)) hi += 1;
  lo -= isBlackKey(lo - 1) ? 2 : 1;
  hi += isBlackKey(hi + 1) ? 2 : 1;
  const whites = () => {
    let n = 0;
    for (let m = lo; m <= hi; m++) if (!isBlackKey(m)) n++;
    return n;
  };
  let toggle = false;
  while (whites() < minWhites) {
    if (toggle) hi += isBlackKey(hi + 1) ? 2 : 1;
    else lo -= isBlackKey(lo - 1) ? 2 : 1;
    toggle = !toggle;
  }
  return [lo, hi];
}

function mcqQuestion(m: Mcq, prompt?: string): Question {
  const options = shuffle([m.a, ...shuffle(m.wrong).slice(0, 3)]).map((label) => ({ id: label, label }));
  return { id: uid(), prompt: prompt ?? m.q, visual: m.visual, input: { type: 'choices', options, answer: m.a, layout: 'list' }, explain: m.explain };
}

const beatsLabel = (b: number) => (b === 0.5 ? '½' : b === 1.5 ? '1½' : b === 0.75 ? '¾' : b === 0.25 ? '¼' : String(b));

// ---------------------------------------------------------------- symbol banks

const DYNAMICS: { glyph: keyof typeof G.dynamics; term: string; meaning: string }[] = [
  { glyph: 'pp', term: 'pianissimo', meaning: 'Very soft' },
  { glyph: 'p', term: 'piano', meaning: 'Soft' },
  { glyph: 'mp', term: 'mezzo piano', meaning: 'Moderately soft' },
  { glyph: 'mf', term: 'mezzo forte', meaning: 'Moderately loud' },
  { glyph: 'f', term: 'forte', meaning: 'Loud' },
  { glyph: 'ff', term: 'fortissimo', meaning: 'Very loud' },
  { glyph: 'sfz', term: 'sforzando', meaning: 'Sudden strong accent' },
];

const ARTICULATIONS: { glyph: string; name: string; meaning: string }[] = [
  { glyph: G.staccatoAbove, name: 'Staccato', meaning: 'Short and detached' },
  { glyph: G.accentAbove, name: 'Accent', meaning: 'Play with emphasis' },
  { glyph: G.tenutoAbove, name: 'Tenuto', meaning: 'Hold for full value, slight stress' },
  { glyph: G.fermataAbove, name: 'Fermata', meaning: 'Pause / hold longer than written' },
  { glyph: G.crescendo, name: 'Crescendo', meaning: 'Gradually louder' },
  { glyph: G.diminuendo, name: 'Diminuendo', meaning: 'Gradually softer' },
];

const TEMPO: [string, string][] = [
  ['Largo', 'Very slow and broad'],
  ['Adagio', 'Slow, at ease'],
  ['Andante', 'At a walking pace'],
  ['Moderato', 'At a moderate speed'],
  ['Allegro', 'Fast and lively'],
  ['Presto', 'Very fast'],
  ['Ritardando (rit.)', 'Gradually slowing down'],
  ['Accelerando (accel.)', 'Gradually getting faster'],
  ['A tempo', 'Return to the original speed'],
  ['Rubato', 'Flexible, expressive tempo'],
  ['Legato', 'Smooth and connected'],
  ['Dolce', 'Sweetly'],
  ['Cantabile', 'In a singing style'],
];

const NAVIGATION: { glyph?: string; term: string; meaning: string }[] = [
  { glyph: G.segno, term: 'Segno', meaning: 'The sign: a return point for D.S.' },
  { glyph: G.coda, term: 'Coda', meaning: 'Jump to the ending section marked Coda' },
  { glyph: G.repeatRight, term: 'End repeat', meaning: 'Go back to the start repeat (or beginning)' },
  { term: 'D.C. al Fine', meaning: 'Back to the beginning, finish at Fine' },
  { term: 'D.S. al Coda', meaning: 'Back to the sign, then jump to the Coda' },
  { term: 'Fine', meaning: 'The end' },
];

// ---------------------------------------------------------------- generate

export function generate(spec: ExerciseSpec, ctx: GenContext): Question {
  const { naming } = ctx;
  switch (spec.kind) {
    case 'noteName': {
      const pt = p(pick(spec.pool));
      const c = clefFor(pt, spec.clef);
      return {
        id: uid(),
        prompt: 'Name this note',
        visual: { type: 'score', spec: singleNote(pt, spec.clef), playable: true },
        input: { type: 'choices', options: letterChoices(naming), answer: LETTERS[pt.step], layout: 'row' },
        explain: explainNote(pt, spec.clef, naming),
        noteKey: `${c}:${pitchKey(pt)}`,
        notesRead: 1,
      };
    }
    case 'noteKey': {
      const pt = p(pick(spec.pool));
      const c = clefFor(pt, spec.clef);
      const all = spec.pool.map((n) => midi(p(n)));
      const [low, high] = rangeFor(all);
      return {
        id: uid(),
        prompt: 'Play this note on the keyboard',
        visual: { type: 'score', spec: singleNote(pt, spec.clef) },
        input: { type: 'keyboard', low, high, answer: [midi(pt)] },
        explain: explainNote(pt, spec.clef, naming) + (pt.alter !== 0 ? ` The ${pt.alter > 0 ? 'sharp raises' : 'flat lowers'} it by a half step.` : ''),
        noteKey: `${c}:${pitchKey(pt)}`,
        notesRead: 1,
      };
    }
    case 'accidentalKey': {
      const pt = p(pick(spec.pool));
      const all = spec.pool.map((n) => midi(p(n)));
      const [low, high] = rangeFor(all);
      const dir = pt.alter > 0 ? 'A sharp (♯) raises a note one half step — to the very next key on the right.' : 'A flat (♭) lowers a note one half step — to the very next key on the left.';
      return {
        id: uid(),
        prompt: `Play ${fullName(pt, naming)}`,
        visual: { type: 'score', spec: singleNote(pt, 'treble') },
        input: { type: 'keyboard', low, high, answer: [midi(pt)] },
        explain: dir,
        notesRead: 1,
      };
    }
    case 'placeNote': {
      const pt = p(pick(spec.pool));
      return {
        id: uid(),
        prompt: `Tap the staff to write ${fullName(pt, naming)}`,
        visual: undefined,
        input: { type: 'staffTap', clef: spec.clef, answerPos: staffPosition(pt, spec.clef) },
        explain: explainNote(pt, spec.clef, naming),
      };
    }
    case 'lineSpace': {
      const pt = p(pick(spec.pool));
      const pos = staffPosition(pt, spec.clef);
      const line = pos % 2 === 0;
      return {
        id: uid(),
        prompt: 'Is this note on a line or in a space?',
        visual: { type: 'score', spec: singleNote(pt, spec.clef) },
        input: { type: 'choices', options: [{ id: 'line', label: 'Line' }, { id: 'space', label: 'Space' }], answer: line ? 'line' : 'space', layout: 'row' },
        explain: line ? 'A line note has the staff line running straight through the middle of its head.' : 'A space note sits between two lines — the lines touch its top and bottom.',
      };
    }
    case 'alphabet': {
      const start = randInt(0, 6);
      const dist = pick([1, 1, 2, -1, -1, -2, 3]);
      const ans = (((start + dist) % 7) + 7) % 7;
      const startName = letterName({ step: start as Pitch['step'], alter: 0, octave: 4 }, naming);
      const prompt = dist === 1 ? `Which letter comes after ${startName}?` : dist === -1 ? `Which letter comes before ${startName}?` : `Which letter is ${Math.abs(dist)} steps ${dist > 0 ? 'above' : 'below'} ${startName}?`;
      return {
        id: uid(),
        prompt,
        input: { type: 'choices', options: letterChoices(naming), answer: LETTERS[ans], layout: 'row' },
        explain: 'The musical alphabet uses only seven letters, A to G, and then starts again: … E F G A B C D E F G A …',
      };
    }
    case 'keyFind': {
      const target = pick(spec.letters);
      const pt = p(`${target}4`);
      const low = spec.low ?? 48;
      const high = spec.high ?? 71;
      const answers: number[] = [];
      for (let m = low; m <= high; m++) if ((((m - midi(pt)) % 12) + 12) % 12 === 0) answers.push(m);
      const hint =
        pt.alter !== 0
          ? 'Black keys take their names from neighbours: the key right of F is F♯, the key left of B is B♭.'
          : pt.step === 0
            ? 'C is always the white key just to the left of the group of two black keys.'
            : pt.step === 3
              ? 'F is the white key just to the left of the group of three black keys.'
              : 'Find the black-key groups first: C D E surround the two black keys, F G A B surround the three.';
      return {
        id: uid(),
        prompt: `Tap any ${letterName(pt, naming)} on the keyboard`,
        input: { type: 'keyboard', low, high, answer: answers, anyOctave: true },
        explain: hint,
      };
    }
    case 'durationName':
    case 'durationBeats': {
      const d = pick(spec.values);
      const isRest = !!spec.rests && Math.random() < 0.5;
      const dotted = !!spec.dotted && d !== 'w' && d !== '16' && Math.random() < 0.5;
      const glyph = (isRest ? G.rests[d] : G.notes[d]) + (dotted ? ` ${G.textDot}` : '');
      const name = isRest ? REST_NAMES[d] : ctx.british ? DURATION_NAMES[d].uk : DURATION_NAMES[d].us;
      const beats = DURATION_BEATS[d] * (dotted ? 1.5 : 1);
      if (spec.kind === 'durationName') {
        const pool = spec.values.map((v) => (isRest ? REST_NAMES[v] : ctx.british ? DURATION_NAMES[v].uk : DURATION_NAMES[v].us));
        const fullName_ = (dotted ? 'Dotted ' + name.toLowerCase() : name);
        const optionsPool = dotted ? pool.map((n) => 'Dotted ' + n.toLowerCase()) : pool;
        return {
          id: uid(),
          prompt: `What is this ${isRest ? 'rest' : 'note'} called?`,
          visual: { type: 'glyph', text: glyph },
          input: { type: 'choices', options: sampleWith(optionsPool, 4, fullName_).map((l) => ({ id: l, label: l })), answer: fullName_, layout: 'list' },
          explain: `${fullName_}: ${beatsLabel(beats)} beat${beats === 1 ? '' : 's'} in 4/4.${dotted ? ' A dot adds half the note’s value again.' : ''}`,
        };
      }
      const beatPool = [0.5, 1, 1.5, 2, 3, 4, 6].map(beatsLabel);
      return {
        id: uid(),
        prompt: `How many beats does this ${isRest ? 'rest' : 'note'} last in 4/4?`,
        visual: { type: 'glyph', text: glyph, caption: dotted ? 'Dotted' : undefined },
        input: { type: 'choices', options: sampleWith(beatPool, 4, beatsLabel(beats)).map((l) => ({ id: l, label: l })), answer: beatsLabel(beats), layout: 'row' },
        explain: `A ${dotted ? 'dotted ' : ''}${name.toLowerCase()} lasts ${beatsLabel(beats)} beat${beats === 1 ? '' : 's'}.${dotted ? ` The dot adds half: ${beatsLabel(DURATION_BEATS[d])} + ${beatsLabel(DURATION_BEATS[d] / 2)}.` : ''}`,
      };
    }
    case 'measureComplete': {
      const time = pick(spec.times);
      const mb = measureBeats(time);
      const candidates: [DurationType, 0 | 1][] = (
        [
          ['q', 0],
          ['h', 0],
          ['8', 0],
          ['h', 1],
          ['q', 1],
          ['w', 0],
        ] as [DurationType, 0 | 1][]
      ).filter(([d, dot]) => {
        const b = DURATION_BEATS[d] * (dot ? 1.5 : 1);
        return b < mb && (spec.level >= 3 || (d !== '8' && !dot));
      });
      const [d, dot] = pick(candidates);
      const missing = DURATION_BEATS[d] * (dot ? 1.5 : 1);
      const toks = rhythmMeasure(mb - missing, Math.min(spec.level, 3));
      const pitch: Pitch = { step: 6, alter: 0, octave: 4 };
      const notes: ScoreNote[] = toks.map((t) => {
        const r = t.startsWith('r');
        const core = r ? t.slice(1) : t;
        return { pitches: r ? [] : [pitch], duration: core.replace('.', '') as DurationType, dots: core.endsWith('.') ? 1 : 0 };
      });
      const label = (dd: DurationType, dt: 0 | 1) => `${dt ? 'Dotted ' : ''}${(ctx.british ? DURATION_NAMES[dd].uk : DURATION_NAMES[dd].us).toLowerCase()}`;
      const opts = (
        [
          ['8', 0],
          ['q', 0],
          ['q', 1],
          ['h', 0],
          ['h', 1],
          ['w', 0],
        ] as [DurationType, 0 | 1][]
      ).map(([dd, dt]) => label(dd, dt));
      const ans = label(d, dot);
      return {
        id: uid(),
        prompt: `Which single note completes this ${time.beats}/${time.unit} bar?`,
        visual: { type: 'score', spec: { clef: 'treble', time, notes, barlines: false } },
        input: { type: 'choices', options: sampleWith(opts, 4, ans).map((l) => ({ id: l, label: l[0].toUpperCase() + l.slice(1) })), answer: ans, layout: 'list' },
        explain: `${time.beats}/${time.unit} holds ${mb} quarter-note beats. The bar has ${beatsLabel(mb - missing)}, so it needs ${beatsLabel(missing)} more.`,
      };
    }
    case 'rhythmTap': {
      const notes = generateRhythm({ time: spec.time, measures: spec.measures, level: spec.level });
      return {
        id: uid(),
        prompt: 'Tap the rhythm in time with the click',
        input: { type: 'rhythmTap', spec: { clef: 'treble', time: spec.time, notes, finalBar: true }, bpm: spec.bpm },
        explain: 'Count steadily before you start. Tap exactly as each note begins and stay still through rests.',
      };
    }
    case 'halfWhole': {
      const a = randInt(60, 70);
      const whole = Math.random() < 0.5;
      const b = a + (whole ? 2 : 1);
      return {
        id: uid(),
        prompt: 'Half step or whole step?',
        visual: { type: 'keyboard', low: 60, high: 72, marks: { [a]: 'hint', [b]: 'hint' }, labels: false },
        input: { type: 'choices', options: [{ id: 'half', label: 'Half step' }, { id: 'whole', label: 'Whole step' }], answer: whole ? 'whole' : 'half', layout: 'row' },
        explain: whole ? 'There is exactly one key between them: two half steps make a whole step.' : 'They are direct neighbours with no key in between: a half step (semitone). E–F and B–C are half steps with no black key between.',
        audio: { kind: 'pitches', pitches: [fromMidi(a), fromMidi(b)] },
      };
    }
    case 'enharmonic': {
      const base = pick([61, 63, 66, 68, 70]);
      const sharp = fromMidi(base);
      const flat = fromMidi(base, true);
      const askSharp = Math.random() < 0.5;
      const q = askSharp ? sharp : flat;
      const ans = askSharp ? flat : sharp;
      const pool = [61, 63, 66, 68, 70].flatMap((m) => [fromMidi(m), fromMidi(m, true)]).map((x) => letterName(x, naming));
      return {
        id: uid(),
        prompt: `Which note is enharmonic to ${letterName(q, naming)}?`,
        visual: { type: 'keyboard', low: 60, high: 71, marks: { [base]: 'hint' }, labels: false },
        input: {
          type: 'choices',
          options: sampleWith(pool.filter((x) => x !== letterName(q, naming)), 4, letterName(ans, naming)).map((l) => ({ id: l, label: l })),
          answer: letterName(ans, naming),
          layout: 'row',
        },
        explain: `${letterName(q, naming)} and ${letterName(ans, naming)} are the same key on the piano — two spellings of one sound.`,
      };
    }
    case 'stepSkip': {
      const lowPos = spec.clef === 'treble' ? 30 : 18;
      const a = fromDiatonic(lowPos + randInt(0, 6));
      const move = pick([0, 1, -1, 1, -1, 2, -2, 2, -2, 3, -3, 4]);
      const b = fromDiatonic(diatonic(a) + move);
      const abs = Math.abs(move);
      const ans = abs === 0 ? 'repeat' : abs === 1 ? 'step' : abs === 2 ? 'skip' : 'leap';
      const dir = move > 0 ? 'up' : 'down';
      return {
        id: uid(),
        prompt: 'How does the melody move?',
        visual: { type: 'score', spec: { clef: spec.clef, notes: [{ pitches: [a], duration: 'q' }, { pitches: [b], duration: 'q' }] }, playable: true },
        input: {
          type: 'choices',
          options: [
            { id: 'repeat', label: 'Repeat' },
            { id: 'step', label: 'Step' },
            { id: 'skip', label: 'Skip' },
            { id: 'leap', label: 'Leap' },
          ],
          answer: ans,
          layout: 'grid',
        },
        explain:
          ans === 'repeat'
            ? 'Same line or space: the note repeats.'
            : ans === 'step'
              ? `Line to the next space (or space to line): a step ${dir} — a 2nd.`
              : ans === 'skip'
                ? `Line to line (or space to space): a skip ${dir} — a 3rd.`
                : `It jumps more than a 3rd: a leap ${dir} (a ${intervalNumberName(abs + 1)}).`,
        notesRead: 2,
      };
    }
    case 'intervalNumber': {
      const lowPos = spec.clef === 'treble' ? 29 : spec.clef === 'bass' ? 17 : 23;
      const n = randInt(2, spec.max);
      const a = fromDiatonic(lowPos + randInt(0, 8 - n + 1 + 2));
      const b = fromDiatonic(diatonic(a) + n - 1);
      const harmonic = Math.random() < 0.35;
      const notes: ScoreNote[] = harmonic ? [{ pitches: [a, b], duration: 'w' }] : [{ pitches: [a], duration: 'h' }, { pitches: [b], duration: 'h' }];
      const nums = Array.from({ length: spec.max - 1 }, (_, i) => i + 2);
      return {
        id: uid(),
        prompt: 'What is the interval number?',
        visual: { type: 'score', spec: { clef: spec.clef, notes }, playable: true },
        input: { type: 'choices', options: sampleWith(nums, Math.min(4, nums.length), n).map((x) => ({ id: String(x), label: intervalNumberName(x) })), answer: String(n), layout: 'grid' },
        explain: `Count every letter from the bottom note to the top, including both: ${Array.from({ length: n }, (_, i) => letterName(fromDiatonic(diatonic(a) + i), naming)).join('–')} = ${n} letters, a ${intervalNumberName(n)}.`,
        notesRead: 2,
      };
    }
    case 'intervalQuality': {
      const code = pick(spec.set);
      const q = code[0] as IntervalQuality;
      const num = Number(code.slice(1));
      let a: Pitch;
      let b: Pitch;
      let guard = 0;
      do {
        const lowPos = spec.clef === 'treble' ? 29 : 17;
        a = fromDiatonic(lowPos + randInt(0, 5), pick([0, 0, 0, 1, -1]) as Pitch['alter']);
        b = intervalAbove(a, num, q);
      } while ((Math.abs(b.alter) > 1 || Math.abs(a.alter) > 1) && guard++ < 30);
      const iv = intervalBetween(a, b);
      const ans = intervalName(iv);
      const pool = spec.set.map((c) => intervalName({ quality: c[0] as IntervalQuality, number: Number(c.slice(1)) }));
      return {
        id: uid(),
        prompt: 'Name this interval',
        visual: { type: 'score', spec: { clef: spec.clef, notes: [{ pitches: [a], duration: 'h' }, { pitches: [b], duration: 'h' }] }, playable: true },
        input: { type: 'choices', options: sampleWith(pool, Math.min(4, pool.length), ans).map((l) => ({ id: l, label: l })), answer: ans, layout: 'list' },
        explain: `${letterName(a, naming)} up to ${letterName(b, naming)} spans ${iv.semitones} half steps across ${num} letter names: a ${ans}.`,
        notesRead: 2,
      };
    }
    case 'earInterval': {
      const code = pick(spec.set);
      const q = code[0] as IntervalQuality;
      const num = Number(code.slice(1));
      const root = fromMidi(randInt(55, 67));
      const top = intervalAbove(root, num, q);
      const ans = intervalName({ quality: q, number: num });
      const pool = spec.set.map((c) => intervalName({ quality: c[0] as IntervalQuality, number: Number(c.slice(1)) }));
      const songs: Record<string, string> = {
        m2: 'Think of the "Jaws" theme.',
        M2: 'The first two notes of "Happy Birthday" ("Hap-py").',
        m3: 'The opening of "Greensleeves".',
        M3: 'The opening of "When the Saints Go Marching In".',
        P4: 'The opening of "Here Comes the Bride".',
        A4: 'The tritone — the restless opening of "Maria" from West Side Story.',
        P5: 'The opening of "Twinkle Twinkle" ("Twin-kle … twin-kle").',
        m6: 'The opening of "The Entertainer" (the leap after the pickup).',
        M6: 'The opening of "My Bonnie Lies Over the Ocean".',
        m7: 'The opening of "Somewhere" from West Side Story.',
        M7: 'A wide, tense leap — one half step short of an octave.',
        P8: 'The opening of "Somewhere Over the Rainbow".',
      };
      return {
        id: uid(),
        prompt: 'Listen. Which interval do you hear?',
        audio: { kind: 'pitches', pitches: [root, top], harmonic: spec.harmonic },
        autoPlay: true,
        input: { type: 'choices', options: sampleWith(pool, Math.min(4, pool.length), ans).map((l) => ({ id: l, label: l })), answer: ans, layout: 'list' },
        explain: `${ans}. ${songs[code] ?? ''}`,
      };
    }
    case 'keySig': {
      let fifths = 0;
      const lo = spec.sharpsOnly ? 0 : -spec.maxFifths;
      const hi = spec.flatsOnly ? 0 : spec.maxFifths;
      fifths = randInt(lo, hi);
      const mode = spec.mode === 'both' ? pick(['major', 'minor'] as const) : spec.mode;
      const ans = keyName(fifths, mode);
      const pool: string[] = [];
      for (let f = lo; f <= hi; f++) pool.push(keyName(f, mode));
      const count = Math.abs(fifths);
      const rule =
        fifths > 0
          ? `${count} sharp${count > 1 ? 's' : ''}. For sharp keys the major key is a half step above the last sharp.`
          : fifths < 0
            ? `${count} flat${count > 1 ? 's' : ''}. For flat keys the major key is the second-to-last flat${count === 1 ? ' (one flat is F major)' : ''}.`
            : 'No sharps or flats: C major (or its relative, A minor).';
      return {
        id: uid(),
        prompt: `Which ${mode} key has this key signature?`,
        visual: { type: 'score', spec: { clef: spec.clef, keyFifths: fifths, notes: [] } },
        input: { type: 'choices', options: sampleWith(pool, Math.min(4, pool.length), ans).map((l) => ({ id: l, label: l })), answer: ans, layout: 'grid' },
        explain: rule + (mode === 'minor' ? ' The relative minor is three half steps below the major key.' : ''),
      };
    }
    case 'scaleDegree': {
      const fifths = pick(spec.fifths);
      const sc = scale(tonicOf(fifths), 'major');
      const degree = randInt(2, 7);
      const names = ['', 'tonic', 'supertonic', 'mediant', 'subdominant', 'dominant', 'submediant', 'leading tone'];
      const ans = sc[degree - 1];
      const ansLabel = letterName(ans, naming);
      const pool = sc.slice(0, 7).map((x) => letterName(x, naming));
      return {
        id: uid(),
        prompt: `What is the ${intervalNumberName(degree).toLowerCase()} degree (${names[degree]}) of ${keyName(fifths)}?`,
        input: { type: 'choices', options: sampleWith(pool, 4, ansLabel).map((l) => ({ id: l, label: l })), answer: ansLabel, layout: 'row' },
        explain: `${keyName(fifths)}: ${sc.slice(0, 7).map((x) => letterName(x, naming)).join(' ')}. Degree ${degree} is ${ansLabel}.`,
      };
    }
    case 'chordQuality':
    case 'chordName': {
      const quality = pick(spec.qualities);
      const roots = spec.kind === 'chordName' ? spec.roots : ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb3', 'Eb4'];
      let root = p(pick(roots));
      if (spec.clef === 'bass') root = { ...root, octave: root.octave - 2 };
      const notes = chord(root, quality);
      const visual = { type: 'score' as const, spec: { clef: spec.clef, notes: [{ pitches: notes, duration: 'w' as const }] }, playable: true };
      const recipe: Record<ChordQuality, string> = {
        major: 'major 3rd + minor 3rd (4 + 3 half steps)',
        minor: 'minor 3rd + major 3rd (3 + 4 half steps)',
        diminished: 'two minor 3rds (3 + 3 half steps)',
        augmented: 'two major 3rds (4 + 4 half steps)',
        maj7: 'major triad + major 7th',
        dom7: 'major triad + minor 7th',
        min7: 'minor triad + minor 7th',
        m7b5: 'diminished triad + minor 7th',
        dim7: 'three stacked minor 3rds',
      };
      if (spec.kind === 'chordQuality') {
        const pool = spec.qualities.map((q) => CHORD_LABEL[q]);
        return {
          id: uid(),
          prompt: 'What quality is this chord?',
          visual,
          input: { type: 'choices', options: sampleWith(pool, Math.min(4, pool.length), CHORD_LABEL[quality]).map((l) => ({ id: l, label: l })), answer: CHORD_LABEL[quality], layout: 'grid' },
          explain: `${CHORD_LABEL[quality]}: ${recipe[quality]}. Notes: ${notes.map((x) => letterName(x, naming)).join('–')}.`,
          notesRead: notes.length,
        };
      }
      const ans = chordSymbol(root, quality);
      const distract = [
        chordSymbol(root, quality === 'major' ? 'minor' : 'major'),
        chordSymbol(fromDiatonic(diatonic(root) + 2, root.alter), quality),
        chordSymbol(fromDiatonic(diatonic(root) + 4, root.alter), quality),
        chordSymbol(fromDiatonic(diatonic(root) - 2, root.alter), quality),
      ];
      return {
        id: uid(),
        prompt: 'Name this chord',
        visual,
        input: { type: 'choices', options: shuffle([ans, ...shuffle([...new Set(distract)].filter((x) => x !== ans)).slice(0, 3)]).map((l) => ({ id: l, label: l })), answer: ans, layout: 'grid' },
        explain: `The lowest note of a root-position triad is the root (${letterName(root, naming)}). It is ${recipe[quality]}, so it is ${ans}.`,
        notesRead: notes.length,
      };
    }
    case 'inversion': {
      const root = p(pick(['C4', 'D4', 'F4', 'G4', 'A4']));
      const quality = pick<ChordQuality>(['major', 'minor']);
      const inv = randInt(0, 2);
      const notes = chord(root, quality, inv);
      const labels = ['Root position', '1st inversion', '2nd inversion'];
      return {
        id: uid(),
        prompt: 'Which position is this triad in?',
        visual: { type: 'score', spec: { clef: spec.clef, notes: [{ pitches: notes, duration: 'w' }] }, playable: true },
        input: { type: 'choices', options: labels.map((l) => ({ id: l, label: l })), answer: labels[inv], layout: 'list' },
        explain: `The root is ${letterName(root, naming)}. The lowest note is ${letterName(notes[0], naming)} — ${inv === 0 ? 'the root, so root position (looks like a snowman: line-line-line or space-space-space).' : inv === 1 ? 'the 3rd, so 1st inversion (6/3).' : 'the 5th, so 2nd inversion (6/4).'}`,
        notesRead: 3,
      };
    }
    case 'roman': {
      const fifths = pick(spec.fifths);
      const tonic = tonicOf(fifths);
      const degree = randInt(1, 7);
      const t = diatonicTriad(tonic, degree);
      const romans = [1, 2, 3, 4, 5, 6, 7].map((d) => diatonicTriad(tonic, d).roman);
      return {
        id: uid(),
        prompt: `In ${keyName(fifths)}, which chord is this?`,
        visual: { type: 'score', spec: { clef: 'treble', keyFifths: fifths, notes: [{ pitches: t.notes, duration: 'w' }] }, playable: true },
        input: { type: 'choices', options: sampleWith(romans, 4, t.roman).map((l) => ({ id: l, label: l })), answer: t.roman, layout: 'grid' },
        explain: `Its root ${letterName(t.root, naming)} is degree ${degree} of ${keyName(fifths)}. Uppercase numerals are major, lowercase minor, ° diminished: I ii iii IV V vi vii°.`,
        notesRead: 3,
      };
    }
    case 'earChord': {
      const quality = pick(spec.qualities);
      const root = fromMidi(randInt(55, 64));
      const notes = chord(root, quality);
      const pool = spec.qualities.map((q) => CHORD_LABEL[q]);
      const feel: Partial<Record<ChordQuality, string>> = {
        major: 'Major sounds bright and stable.',
        minor: 'Minor sounds darker, more serious.',
        diminished: 'Diminished sounds tense and unstable — it wants to move.',
        augmented: 'Augmented sounds dreamy, suspended, unresolved.',
        dom7: 'Dominant 7th has a bluesy pull towards home.',
        maj7: 'Major 7th sounds lush and jazzy.',
        min7: 'Minor 7th sounds mellow and soft.',
      };
      return {
        id: uid(),
        prompt: 'Listen. What quality is this chord?',
        audio: { kind: 'pitches', pitches: notes, harmonic: true },
        autoPlay: true,
        input: { type: 'choices', options: sampleWith(pool, Math.min(4, pool.length), CHORD_LABEL[quality]).map((l) => ({ id: l, label: l })), answer: CHORD_LABEL[quality], layout: 'grid' },
        explain: `${CHORD_LABEL[quality]}. ${feel[quality] ?? ''}`,
      };
    }
    case 'cadence': {
      const tonic = p('C4');
      const kinds = [
        { name: 'Perfect (authentic)', degs: [5, 1], why: 'V → I: the strongest, most final ending.' },
        { name: 'Plagal', degs: [4, 1], why: 'IV → I: the gentle "Amen" ending.' },
        { name: 'Imperfect (half)', degs: [1, 5], why: 'Ends on V: sounds like a question, unfinished.' },
        { name: 'Interrupted (deceptive)', degs: [5, 6], why: 'V → vi: we expect I but get a surprise minor chord.' },
      ];
      const k = pick(kinds);
      const chords = [diatonicTriad(tonic, 1), ...k.degs.map((d) => diatonicTriad(tonic, d))].map((t) => {
        const ns = t.notes.map((n) => (midi(n) > 69 ? { ...n, octave: n.octave - 1 } : n));
        return ns.sort((a, b) => midi(a) - midi(b));
      });
      return {
        id: uid(),
        prompt: 'Listen to the ending. Which cadence is it?',
        visual: { type: 'score', spec: { clef: 'treble', notes: chords.map((c) => ({ pitches: c, duration: 'h' as const })) }, playable: false },
        audio: { kind: 'sequence', chords, gapMs: 750 },
        autoPlay: true,
        input: { type: 'choices', options: kinds.map((x) => ({ id: x.name, label: x.name })), answer: k.name, layout: 'list' },
        explain: k.why,
      };
    }
    case 'symbol': {
      if (spec.set === 'dynamics') {
        const d = pick(DYNAMICS);
        return {
          id: uid(),
          prompt: 'What does this marking mean?',
          visual: { type: 'glyph', text: G.dynamics[d.glyph], caption: undefined },
          input: { type: 'choices', options: sampleWith(DYNAMICS.map((x) => x.meaning), 4, d.meaning).map((l) => ({ id: l, label: l })), answer: d.meaning, layout: 'list' },
          explain: `${d.glyph} = ${d.term}: ${d.meaning.toLowerCase()}.`,
        };
      }
      if (spec.set === 'articulation') {
        const a = pick(ARTICULATIONS);
        return {
          id: uid(),
          prompt: 'What does this symbol tell you?',
          visual: { type: 'glyph', text: a.glyph },
          input: { type: 'choices', options: sampleWith(ARTICULATIONS.map((x) => x.meaning), 4, a.meaning).map((l) => ({ id: l, label: l })), answer: a.meaning, layout: 'list' },
          explain: `${a.name}: ${a.meaning.toLowerCase()}.`,
        };
      }
      if (spec.set === 'tempo') {
        const [term, meaning] = pick(TEMPO);
        return mcqQuestion({ q: `What does “${term}” mean?`, a: meaning, wrong: TEMPO.filter(([t]) => t !== term).map(([, m]) => m), explain: `${term}: ${meaning.toLowerCase()}.` });
      }
      const n = pick(NAVIGATION);
      return {
        ...mcqQuestion({ q: n.glyph ? 'What does this sign mean?' : `What does “${n.term}” mean?`, a: n.meaning, wrong: NAVIGATION.filter((x) => x !== n).map((x) => x.meaning), explain: `${n.term}: ${n.meaning}.` }),
        visual: n.glyph ? { type: 'glyph', text: n.glyph } : undefined,
      };
    }
    case 'mcq':
      return mcqQuestion(pick(spec.bank));
    case 'sightRead': {
      const notes = generateMelody({ clef: spec.clef, keyFifths: spec.keyFifths, time: spec.time, measures: spec.measures, level: spec.level, mode: spec.mode });
      const midis = notes.flatMap((n) => n.pitches.map(midi));
      const [low, high] = rangeFor(midis, 10);
      return {
        id: uid(),
        prompt: 'Sight-read: play each note in order',
        input: { type: 'sequence', spec: { clef: spec.clef, keyFifths: spec.keyFifths, time: spec.time, notes, finalBar: true }, low, high, bpm: 72 },
        explain: 'Before playing, scan the key signature, time signature, highest and lowest notes, and look for steps, skips and repeated patterns.',
        notesRead: midis.length,
      };
    }
    case 'bestEnding': {
      const fifths = pick(spec.fifths);
      const time: TimeSignature = { beats: 4, unit: 4 };
      const notes = generateMelody({ clef: 'treble', keyFifths: fifths, time, measures: 2, level: 2 });
      const final = notes[notes.length - 1];
      const tonic = final.pitches[0];
      const sc = scale(tonic, 'major');
      const wrong = [sc[1], sc[6].octave === tonic.octave ? { ...sc[6], octave: sc[6].octave - 1 } : sc[6], sc[3]];
      const body = notes.slice(0, -1);
      const options = shuffle([tonic, ...shuffle(wrong).slice(0, 2)]).map((pt) => ({ id: pitchKey(pt), label: letterName(pt, naming) }));
      return {
        id: uid(),
        prompt: 'Which final note makes this melody sound finished?',
        visual: { type: 'score', spec: { clef: 'treble', keyFifths: fifths, time, notes: [...body, { pitches: [], duration: final.duration, state: 'ghost' }], barlines: true }, playable: true },
        input: { type: 'choices', options, answer: pitchKey(tonic), layout: 'row' },
        explain: `Ending on the tonic, ${letterName(tonic, naming)} (do), gives a feeling of arrival. Ending on the 2nd or 7th sounds like an unanswered question.`,
      };
    }
    case 'progression': {
      const fifths = pick(spec.fifths);
      const tonic = tonicOf(fifths);
      const progs: { name: string; degs: number[] }[] = [
        { name: 'I–V–vi–IV', degs: [1, 5, 6, 4] },
        { name: 'I–IV–V–I', degs: [1, 4, 5, 1] },
        { name: 'ii–V–I', degs: [2, 5, 1] },
        { name: 'I–vi–IV–V', degs: [1, 6, 4, 5] },
        { name: 'vi–IV–I–V', degs: [6, 4, 1, 5] },
      ];
      const pr = pick(progs);
      const spell = (degs: number[]) => degs.map((d) => { const t = diatonicTriad(tonic, d); return chordSymbol(t.root, t.quality); }).join(' – ');
      const ans = spell(pr.degs);
      const wrongs = shuffle(progs.filter((x) => x !== pr)).slice(0, 3).map((x) => spell(x.degs));
      return {
        id: uid(),
        prompt: `In ${keyName(fifths)}, which chords make ${pr.name}?`,
        input: { type: 'choices', options: shuffle([ans, ...wrongs]).map((l) => ({ id: l, label: l })), answer: ans, layout: 'list' },
        explain: `Build a triad on each scale degree of ${keyName(fifths)}: ${[1, 2, 3, 4, 5, 6].map((d) => { const t = diatonicTriad(tonic, d); return `${t.roman}=${chordSymbol(t.root, t.quality)}`; }).join(', ')}.`,
      };
    }
  }
}

/** For lists like "C4 D4 E4": convenience to build note pools. */
export function pool(src: string): string[] {
  return src.split(/\s+/).filter(Boolean);
}
