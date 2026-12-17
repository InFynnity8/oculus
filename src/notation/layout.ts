/**
 * Score layout: turns a ScoreSpec into positioned drawing primitives,
 * measured in staff spaces. Kept free of React so it can be unit tested.
 */
import { keyAlter } from '@/theory/harmony';
import { type Alter, type Clef, midi, type Pitch, staffPosition } from '@/theory/pitch';
import { isRest, measureBeats, noteBeats, type NoteState, type ScoreNote, type ScoreSpec } from '@/theory/rhythm';

import { W } from './glyphs';

export interface StaffLayout {
  clef: Clef;
  /** Y of the top staff line, in spaces. */
  top: number;
}

export interface HeadLayout {
  x: number;
  pos: number;
  y: number;
  whole: boolean;
  open: boolean;
  accidental: Alter | 'natural' | null;
  accX: number;
  ledgers: number[]; // y values
  staff: number;
}

export interface NoteLayout {
  index: number;
  x: number;
  width: number;
  heads: HeadLayout[];
  rest: boolean;
  restY: number;
  staff: number;
  stem: { x: number; y1: number; y2: number; up: boolean } | null;
  flags: 0 | 1 | 2;
  beamed: boolean;
  dots: number;
  dotX: number;
  state: NoteState;
  note: ScoreNote;
}

export interface BeamLayout {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  up: boolean;
  level: number;
  state: NoteState;
}

export interface BarLayout {
  x: number;
  final: boolean;
}

export interface KeySigGlyph {
  x: number;
  y: number;
  sharp: boolean;
  staff: number;
}

export interface ScoreLayout {
  width: number;
  height: number;
  staves: StaffLayout[];
  clefX: number;
  keySig: KeySigGlyph[];
  timeX: number | null;
  notes: NoteLayout[];
  beams: BeamLayout[];
  bars: BarLayout[];
  ties: { x1: number; x2: number; y: number; up: boolean }[];
  labelY: number;
  contentStart: number;
}

const BASE_WIDTH: Record<string, number> = { w: 5.2, h: 3.9, q: 3.1, '8': 2.5, '16': 2.1 };

/** Key-signature staff positions on a treble staff; other clefs are offset. */
const SHARP_POS_TREBLE = [8, 5, 9, 6, 3, 7, 4];
const FLAT_POS_TREBLE = [4, 7, 3, 6, 2, 5, 1];
const CLEF_KEY_OFFSET: Record<Clef, number> = { treble: 0, bass: -2, alto: -1 };

export function staffY(top: number, pos: number): number {
  return top + 4 - pos / 2;
}

function staffOfPitch(pt: Pitch, grand: boolean): number {
  if (!grand) return 0;
  return midi(pt) >= 60 ? 0 : 1;
}

export interface LayoutOptions {
  /** Available width in staff spaces; notes are justified to fill it. */
  fitWidth?: number;
  showLabels?: boolean;
  /** Extra vertical room for tapping above/below the staff. */
  minLedgerRoom?: number;
}

export function layoutScore(spec: ScoreSpec, opts: LayoutOptions = {}): ScoreLayout {
  const grand = spec.clef === 'grand';
  const clefs: Clef[] = grand ? ['treble', 'bass'] : [spec.clef as Clef];
  const fifths = spec.keyFifths ?? 0;
  const time = spec.time;
  const showBars = spec.barlines ?? !!time;
  const mBeats = time ? measureBeats(time) : Infinity;
  const compound = time?.unit === 8;
  const beatUnit = compound ? 1.5 : 1;

  // ---- vertical extents
  const room = opts.minLedgerRoom ?? 0;
  const extent = clefs.map(() => ({ hi: 8 + room * 2, lo: -room * 2 }));
  spec.notes.forEach((n) =>
    n.pitches.forEach((pt) => {
      const si = staffOfPitch(pt, grand);
      const pos = staffPosition(pt, clefs[si]);
      extent[si].hi = Math.max(extent[si].hi, pos);
      extent[si].lo = Math.min(extent[si].lo, pos);
    }),
  );
  const marginTop = Math.max(3.2, (extent[0].hi - 8) / 2 + 2.6);
  const staves: StaffLayout[] = [{ clef: clefs[0], top: marginTop }];
  if (grand) {
    const gap = Math.max(5, (Math.max(0, extent[0].lo * -1) + Math.max(0, extent[1].hi - 8)) / 2 + 3);
    staves.push({ clef: clefs[1], top: marginTop + 4 + gap });
  }
  const last = staves[staves.length - 1];
  const bottomExtent = Math.max(0, -extent[extent.length - 1].lo) / 2;
  const hasArt = spec.notes.some((n) => n.articulation);
  const labelY = last.top + 4 + Math.max(2.6, bottomExtent + 2.2) + (spec.dynamic ? 2.4 : 0);
  const showLabels = opts.showLabels ?? spec.notes.some((n) => n.label);
  const height = labelY + (showLabels ? 1.6 : 0) + (hasArt ? 0.6 : 0) + 0.6;

  // ---- horizontal: preamble
  let x = grand ? 1.4 : 0.6;
  const clefX = x;
  x += 3.4;
  const keySig: KeySigGlyph[] = [];
  const count = Math.abs(fifths);
  staves.forEach((st, si) => {
    let kx = x;
    for (let i = 0; i < count; i++) {
      const sharp = fifths > 0;
      const pos = (sharp ? SHARP_POS_TREBLE : FLAT_POS_TREBLE)[i] + CLEF_KEY_OFFSET[st.clef];
      keySig.push({ x: kx, y: staffY(st.top, pos), sharp, staff: si });
      kx += sharp ? 1.05 : 0.95;
    }
  });
  if (count) x += count * (fifths > 0 ? 1.05 : 0.95) + 0.7;
  let timeX: number | null = null;
  if (time && !spec.hideTime) {
    timeX = x;
    x += 2.6;
  }
  x += 0.8;
  const contentStart = x;

  // ---- measure accidentals + natural widths
  type Col = { note: ScoreNote; index: number; acc: (Alter | 'natural' | null)[]; width: number; beat: number; barAfter: boolean };
  const cols: Col[] = [];
  let beat = 0;
  let measureAcc = new Map<string, Alter>();
  spec.notes.forEach((note, index) => {
    const acc = note.pitches.map((pt) => {
      const k = `${pt.step}-${pt.octave}`;
      const current = measureAcc.has(k) ? measureAcc.get(k)! : keyAlter(fifths, pt.step);
      if (current === pt.alter) return null;
      measureAcc.set(k, pt.alter);
      return pt.alter === 0 ? 'natural' : pt.alter;
    });
    const hasAcc = acc.some((a) => a !== null);
    const width = BASE_WIDTH[note.duration] + (hasAcc ? 1.3 : 0) + (note.dots ? 0.7 : 0) + (note.label ? 0.4 : 0);
    const startBeat = beat;
    beat += noteBeats(note);
    let barAfter = false;
    if (showBars && Math.abs(beat / mBeats - Math.round(beat / mBeats)) < 1e-6 && beat > 0) {
      barAfter = true;
      measureAcc = new Map();
    }
    cols.push({ note, index, acc, width, beat: startBeat, barAfter });
  });

  const barSpace = 1.6;
  const natural = cols.reduce((s, c) => s + c.width + (c.barAfter ? barSpace : 0), 0);
  const endPad = 1.2;
  let stretch = 1;
  if (opts.fitWidth && natural > 0) {
    const avail = opts.fitWidth - contentStart - endPad;
    stretch = Math.max(0.55, Math.min(cols.length <= 2 ? 5 : 2.6, avail / natural));
  }

  // ---- place notes
  const notes: NoteLayout[] = [];
  const bars: BarLayout[] = [];
  cols.forEach((c) => {
    const n = c.note;
    const w = c.width * stretch;
    const hasAcc = c.acc.some((a) => a !== null);
    const headX = x + (hasAcc ? 1.3 : 0) + Math.max(0, (w - c.width) * (cols.length <= 2 ? 0.4 : 0.15));
    const whole = n.duration === 'w';
    const headW = whole ? W.noteheadWhole : W.notehead;
    const restStaff = n.staff ?? 0;

    const heads: HeadLayout[] = n.pitches.map((pt, i) => {
      const si = n.staff ?? staffOfPitch(pt, grand);
      const st = staves[si];
      const pos = staffPosition(pt, st.clef);
      const y = staffY(st.top, pos);
      const ledgers: number[] = [];
      for (let lp = -2; lp >= pos; lp -= 2) ledgers.push(staffY(st.top, lp));
      for (let lp = 10; lp <= pos; lp += 2) ledgers.push(staffY(st.top, lp));
      const a = c.acc[i];
      const accW = a === 'natural' ? W.natural : a === 1 ? W.sharp : a === -1 ? W.flat : a === 2 ? W.doubleSharp : W.doubleFlat;
      return { x: headX, pos, y, whole, open: whole || n.duration === 'h', accidental: a, accX: headX - accW - 0.25, ledgers, staff: si };
    });

    // stems (one per staff group)
    let stem: NoteLayout['stem'] = null;
    const stemmed = !whole && heads.length > 0;
    if (stemmed) {
      const si = heads[0].staff;
      const group = heads.filter((h) => h.staff === si);
      const avg = group.reduce((s, h) => s + h.pos, 0) / group.length;
      const up = avg < 4;
      const ys = group.map((h) => h.y);
      const topY = Math.min(...ys);
      const botY = Math.max(...ys);
      const len = 3.5;
      const midLine = staffY(staves[si].top, 4);
      if (up) {
        const y2 = Math.min(topY - len, midLine);
        stem = { x: headX + headW - W.stemThickness / 2, y1: botY - 0.17, y2, up };
      } else {
        const y2 = Math.max(botY + len, midLine);
        stem = { x: headX + W.stemThickness / 2, y1: topY + 0.17, y2, up };
      }
      // seconds in a chord: shift upper (stem up) or lower (stem down) head across the stem
      const sorted = [...group].sort((a, b) => a.pos - b.pos);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].pos - sorted[i - 1].pos === 1 && sorted[i - 1].x === headX) {
          if (up) sorted[i].x = headX + headW - W.stemThickness;
          else sorted[i - 1].x = headX - headW + W.stemThickness;
        }
      }
    }

    const restSt = staves[restStaff];
    const restY = n.duration === 'w' ? staffY(restSt.top, 6) : staffY(restSt.top, 4);
    notes.push({
      index: c.index,
      x: headX,
      width: w,
      heads,
      rest: isRest(n),
      restY,
      staff: restStaff,
      stem,
      flags: n.duration === '8' ? 1 : n.duration === '16' ? 2 : 0,
      beamed: false,
      dots: n.dots ?? 0,
      dotX: headX + headW + 0.35,
      state: n.state ?? 'default',
      note: n,
    });
    x += w;
    if (c.barAfter) {
      const isLast = c.index === cols.length - 1;
      if (!isLast) {
        bars.push({ x: x + barSpace * 0.25, final: false });
        x += barSpace;
      }
    }
  });

  // ---- beams: consecutive 8ths/16ths inside the same beat on one staff
  const beams: BeamLayout[] = [];
  let groupStart = -1;
  const flush = (from: number, to: number) => {
    if (to - from < 1) return;
    const g = notes.slice(from, to + 1);
    const avg = g.reduce((s, nl) => s + nl.heads[0].pos, 0) / g.length;
    const up = avg < 4;
    const ext = up ? Math.min(...g.map((nl) => Math.min(...nl.heads.map((h) => h.y)) - 3.3)) : Math.max(...g.map((nl) => Math.max(...nl.heads.map((h) => h.y)) + 3.3));
    g.forEach((nl) => {
      const ys = nl.heads.map((h) => h.y);
      const headW = W.notehead;
      nl.beamed = true;
      nl.stem = up
        ? { x: nl.x + headW - W.stemThickness / 2, y1: Math.max(...ys) - 0.17, y2: ext, up }
        : { x: nl.x + W.stemThickness / 2, y1: Math.min(...ys) + 0.17, y2: ext, up };
    });
    const state = g.every((nl) => nl.state === g[0].state) ? g[0].state : 'default';
    beams.push({ x1: g[0].stem!.x - W.stemThickness / 2, x2: g[g.length - 1].stem!.x + W.stemThickness / 2, y1: ext, y2: ext, up, level: 0, state });
    // secondary beams for runs of sixteenths
    let run = -1;
    for (let i = 0; i <= g.length; i++) {
      const is16 = i < g.length && g[i].note.duration === '16';
      if (is16 && run < 0) run = i;
      if (!is16 && run >= 0) {
        const off = (up ? 1 : -1) * (W.beam + W.beamSpacing);
        const a = g[run].stem!.x;
        let b = g[i - 1].stem!.x;
        let a2 = a;
        if (run === i - 1) {
          // lone sixteenth: stub towards its neighbour
          if (i - 1 > 0) a2 = a - 1.1;
          else b = a + 1.1;
        }
        beams.push({ x1: Math.min(a2, a) - W.stemThickness / 2, x2: Math.max(b, a) + W.stemThickness / 2, y1: ext + off, y2: ext + off, up, level: 1, state });
        run = -1;
      }
    }
  };
  let beatPos = 0;
  let groupBeat = -1;
  notes.forEach((nl, i) => {
    const beamable = !nl.rest && (nl.note.duration === '8' || nl.note.duration === '16') && nl.heads.length > 0 && !nl.note.dots;
    const thisBeat = Math.floor(beatPos / beatUnit + 1e-6);
    const sameStaff = groupStart >= 0 && notes[groupStart].heads[0]?.staff === nl.heads[0]?.staff;
    if (!(beamable && groupStart >= 0 && thisBeat === groupBeat && sameStaff)) {
      if (groupStart >= 0) flush(groupStart, i - 1);
      groupStart = beamable ? i : -1;
      groupBeat = thisBeat;
    }
    beatPos += noteBeats(nl.note);
  });
  if (groupStart >= 0) flush(groupStart, notes.length - 1);

  // ---- ties
  const ties: ScoreLayout['ties'] = [];
  notes.forEach((nl, i) => {
    if (nl.note.tie && notes[i + 1] && nl.heads[0] && notes[i + 1].heads[0]) {
      const up = !(nl.stem?.up ?? true);
      const y = nl.heads[0].y + (up ? -0.7 : 0.7);
      ties.push({ x1: nl.x + W.notehead * 0.8, x2: notes[i + 1].x + W.notehead * 0.2, y, up });
    }
  });

  const width = Math.max(x + endPad, opts.fitWidth ?? 0);
  bars.push({ x: width - 0.4, final: !!spec.finalBar });
  return { width, height, staves, clefX, keySig, timeX, notes, beams, bars, ties, labelY, contentStart };
}

