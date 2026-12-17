/**
 * SMuFL code points (verified against the W3C glyphnames.json) and Bravura
 * metrics in staff spaces. The font's em is 4 staff spaces.
 */
export const G = {
  gClef: '',
  fClef: '',
  cClef: '',
  timeSigCommon: '',
  flat: '',
  natural: '',
  sharp: '',
  doubleSharp: '',
  doubleFlat: '',
  restWhole: '',
  restHalf: '',
  restQuarter: '',
  rest8th: '',
  rest16th: '',
  noteheadWhole: '',
  noteheadHalf: '',
  noteheadBlack: '',
  flag8thUp: '',
  flag8thDown: '',
  flag16thUp: '',
  flag16thDown: '',
  dot: '',
  accentAbove: '',
  staccatoAbove: '',
  tenutoAbove: '',
  fermataAbove: '',
  segno: '',
  coda: '',
  brace: '',
  repeatLeft: '',
  repeatRight: '',
  crescendo: '',
  diminuendo: '',
  /** Stand-alone note symbols (stem included) for "name this value" cards. */
  notes: { w: '', h: '', q: '', '8': '', '16': '' },
  rests: { w: '', h: '', q: '', '8': '', '16': '' },
  textDot: '',
  dynamics: {
    ppp: '',
    pp: '',
    p: '',
    mp: '',
    mf: '',
    f: '',
    ff: '',
    fff: '',
    sfz: '',
  },
} as const;

export function timeSigDigits(n: number): string {
  return String(n)
    .split('')
    .map((d) => String.fromCharCode(0xe080 + Number(d)))
    .join('');
}

/** Advance widths in staff spaces (from Bravura bounding boxes). */
export const W = {
  gClef: 2.684,
  fClef: 2.756,
  cClef: 2.796,
  timeDigit: 1.8,
  sharp: 0.996,
  flat: 0.904,
  natural: 0.672,
  doubleSharp: 0.988,
  doubleFlat: 1.644,
  noteheadWhole: 1.688,
  notehead: 1.18,
  rest: 1.13,
  stemThickness: 0.12,
  staffLine: 0.13,
  ledger: 0.16,
  ledgerExt: 0.4,
  thinBar: 0.16,
  thickBar: 0.5,
  beam: 0.5,
  beamSpacing: 0.25,
} as const;
