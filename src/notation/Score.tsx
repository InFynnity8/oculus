import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, type StyleProp, View, type ViewStyle } from 'react-native';
import Svg, { G as SvgG, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { MusicFont, Paper } from '@/constants/theme';
import type { NoteState, ScoreSpec } from '@/theory/rhythm';

import { G, timeSigDigits, W } from './glyphs';
import { layoutScore, staffY } from './layout';

export interface ScoreProps {
  spec: ScoreSpec;
  /** Staff-space size in px (max when fitting). */
  space?: number;
  /** Fit to container width, shrinking/justifying notes. Default true. */
  fit?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Called with the staff position nearest to a tap (0 = bottom line). */
  onStaffPress?: (pos: number, staff: number) => void;
  /** A translucent "ghost" note drawn at this position (tap-to-place input). */
  ghostPos?: number | null;
  /** Highlights the column of the note at this index (reading cursor). */
  cursor?: number | null;
  minLedgerRoom?: number;
  testID?: string;
}

function stateColor(state: NoteState): string {
  switch (state) {
    case 'active':
      return Paper.active;
    case 'correct':
      return Paper.correct;
    case 'wrong':
      return Paper.wrong;
    case 'ghost':
      return Paper.ghost;
    default:
      return Paper.ink;
  }
}

function accGlyph(a: number | 'natural'): string {
  if (a === 'natural') return G.natural;
  return a === 1 ? G.sharp : a === -1 ? G.flat : a === 2 ? G.doubleSharp : G.doubleFlat;
}

export function Score({ spec, space = 10, fit = true, style, onStaffPress, ghostPos, cursor, minLedgerRoom, testID }: ScoreProps) {
  const [containerW, setContainerW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setContainerW(Math.round(e.nativeEvent.layout.width));

  // First pass at the requested size; if it does not fit, scale the space down.
  let s = space;
  let layout = layoutScore(spec, { minLedgerRoom });
  if (fit && containerW > 0) {
    if (layout.width * s > containerW) s = Math.max(5.5, containerW / layout.width);
    layout = layoutScore(spec, { fitWidth: containerW / s, minLedgerRoom });
    if (layout.width * s > containerW + 1) s = containerW / layout.width;
  }
  const width = fit && containerW > 0 ? containerW : layout.width * s;
  const height = layout.height * s;
  const fs = 4 * s; // SMuFL: 1 em = 4 staff spaces
  const X = (v: number) => v * s;

  const glyph = (key: string, ch: string, x: number, y: number, color: string = Paper.ink, size = fs) => (
    <SvgText key={key} x={X(x)} y={X(y)} fontFamily={MusicFont} fontSize={size} fill={color}>
      {ch}
    </SvgText>
  );

  const els: React.ReactNode[] = [];
  const staffRight = layout.width - 0.4;

  // cursor highlight
  if (cursor != null) {
    const nl = layout.notes.find((n) => n.index === cursor);
    if (nl) {
      const top = layout.staves[0].top - 2;
      const bottom = layout.staves[layout.staves.length - 1].top + 6;
      els.push(<Rect key="cursor" x={X(nl.x - 0.7)} y={X(top)} width={X(W.notehead + 1.4)} height={X(bottom - top)} rx={X(0.6)} fill={Paper.active} opacity={0.09} />);
    }
  }

  // staff lines, clefs
  layout.staves.forEach((st, si) => {
    for (let i = 0; i < 5; i++) {
      els.push(<Line key={`l${si}-${i}`} x1={X(0.2)} x2={X(staffRight)} y1={X(st.top + i)} y2={X(st.top + i)} stroke={Paper.staff} strokeWidth={X(W.staffLine)} />);
    }
    const clefGlyph = st.clef === 'treble' ? G.gClef : st.clef === 'bass' ? G.fClef : G.cClef;
    const clefPos = st.clef === 'treble' ? 2 : st.clef === 'bass' ? 6 : 4;
    els.push(glyph(`clef${si}`, clefGlyph, layout.clefX, staffY(st.top, clefPos)));
    if (spec.time && layout.timeX != null) {
      const num = timeSigDigits(spec.time.beats);
      const den = timeSigDigits(spec.time.unit);
      const numW = String(spec.time.beats).length * W.timeDigit;
      const denW = String(spec.time.unit).length * W.timeDigit;
      const maxW = Math.max(numW, denW);
      els.push(glyph(`tn${si}`, num, layout.timeX + (maxW - numW) / 2, st.top + 1));
      els.push(glyph(`td${si}`, den, layout.timeX + (maxW - denW) / 2, st.top + 3));
    }
  });

  // grand staff brace + system line
  if (layout.staves.length > 1) {
    const top = layout.staves[0].top;
    const bottom = layout.staves[1].top + 4;
    const h = bottom - top;
    els.push(
      <SvgText key="brace" x={X(0.15)} y={X(bottom)} fontFamily={MusicFont} fontSize={fs * (h / 4)} fill={Paper.ink}>
        {G.brace}
      </SvgText>,
    );
    els.push(<Line key="sysline" x1={X(1.2)} x2={X(1.2)} y1={X(top)} y2={X(bottom)} stroke={Paper.ink} strokeWidth={X(W.thinBar)} />);
  }

  // key signature
  layout.keySig.forEach((k, i) => els.push(glyph(`ks${i}`, k.sharp ? G.sharp : G.flat, k.x, k.y)));

  // bar lines
  layout.bars.forEach((b, i) => {
    layout.staves.forEach((st, si) => {
      const top = st.top;
      const bottom = layout.staves.length > 1 && si === 0 ? layout.staves[1].top + 4 : st.top + 4;
      if (layout.staves.length > 1 && si === 1) return;
      if (b.final) {
        els.push(<Line key={`b${i}-${si}a`} x1={X(b.x - 0.75)} x2={X(b.x - 0.75)} y1={X(top)} y2={X(bottom)} stroke={Paper.ink} strokeWidth={X(W.thinBar)} />);
        els.push(<Rect key={`b${i}-${si}b`} x={X(b.x - W.thickBar)} y={X(top)} width={X(W.thickBar)} height={X(bottom - top)} fill={Paper.ink} />);
      } else {
        els.push(<Line key={`b${i}-${si}`} x1={X(b.x)} x2={X(b.x)} y1={X(top)} y2={X(bottom)} stroke={Paper.ink} strokeWidth={X(W.thinBar)} />);
      }
    });
  });

  // notes
  layout.notes.forEach((nl) => {
    const color = stateColor(nl.state);
    const k = `n${nl.index}`;
    if (nl.rest) {
      const d = nl.note.duration;
      const ch = d === 'w' ? G.restWhole : d === 'h' ? G.restHalf : d === 'q' ? G.restQuarter : d === '8' ? G.rest8th : G.rest16th;
      els.push(glyph(`${k}r`, ch, nl.x, nl.restY, color));
      if (nl.dots) els.push(glyph(`${k}rd`, G.dot, nl.x + W.rest + 0.3, nl.restY - 0.5, color));
    }
    nl.heads.forEach((h, hi) => {
      h.ledgers.forEach((ly, li) =>
        els.push(
          <Line
            key={`${k}h${hi}l${li}`}
            x1={X(h.x - W.ledgerExt)}
            x2={X(h.x + (h.whole ? W.noteheadWhole : W.notehead) + W.ledgerExt)}
            y1={X(ly)}
            y2={X(ly)}
            stroke={Paper.ink}
            strokeWidth={X(W.ledger)}
          />,
        ),
      );
      if (h.accidental !== null) els.push(glyph(`${k}h${hi}a`, accGlyph(h.accidental), h.accX, h.y, color));
      const head = h.whole ? G.noteheadWhole : h.open ? G.noteheadHalf : G.noteheadBlack;
      els.push(glyph(`${k}h${hi}`, head, h.x, h.y, color));
      for (let d = 0; d < nl.dots; d++) {
        // dots sit in a space: nudge up when the head is on a line
        const dy = h.pos % 2 === 0 ? -0.5 : 0;
        els.push(glyph(`${k}h${hi}d${d}`, G.dot, nl.dotX + d * 0.5, h.y + dy, color));
      }
    });
    if (nl.stem) {
      els.push(<Line key={`${k}s`} x1={X(nl.stem.x)} x2={X(nl.stem.x)} y1={X(nl.stem.y1)} y2={X(nl.stem.y2)} stroke={color} strokeWidth={X(W.stemThickness)} />);
      if (!nl.beamed && nl.flags > 0) {
        const ch = nl.stem.up ? (nl.flags === 1 ? G.flag8thUp : G.flag16thUp) : nl.flags === 1 ? G.flag8thDown : G.flag16thDown;
        els.push(glyph(`${k}f`, ch, nl.stem.x - W.stemThickness / 2, nl.stem.y2, color));
      }
    }
    const art = nl.note.articulation;
    if (art && nl.heads[0]) {
      const up = nl.stem?.up ?? true;
      const ys = nl.heads.map((h) => h.y);
      const ay = up ? Math.max(...ys) + 1.4 : Math.min(...ys) - 1.0;
      const ch = art === 'staccato' ? G.staccatoAbove : art === 'accent' ? G.accentAbove : art === 'tenuto' ? G.tenutoAbove : G.fermataAbove;
      const ax = art === 'staccato' ? nl.x + 0.42 : art === 'fermata' ? nl.x - 0.6 : nl.x - 0.08;
      const fy = art === 'fermata' ? Math.min(layout.staves[0].top - 0.8, Math.min(...ys) - 1.2) : ay;
      els.push(glyph(`${k}art`, ch, ax, fy, color));
    }
    if (nl.note.label) {
      els.push(
        <SvgText key={`${k}lbl`} x={X(nl.x + W.notehead / 2)} y={X(layout.labelY)} fontSize={X(1.45)} fontWeight="600" fill={color === Paper.ink ? '#55546A' : color} textAnchor="middle">
          {nl.note.label}
        </SvgText>,
      );
    }
  });

  layout.beams.forEach((b, i) => {
    const color = stateColor(b.state);
    const t = W.beam;
    const d = b.up ? 0 : -t;
    els.push(<Path key={`beam${i}`} d={`M${X(b.x1)} ${X(b.y1 + d)} L${X(b.x2)} ${X(b.y2 + d)} L${X(b.x2)} ${X(b.y2 + d + t)} L${X(b.x1)} ${X(b.y1 + d + t)} Z`} fill={color} />);
  });

  layout.ties.forEach((t, i) => {
    const dir = t.up ? -1 : 1;
    const mx = (t.x1 + t.x2) / 2;
    els.push(
      <Path
        key={`tie${i}`}
        d={`M${X(t.x1)} ${X(t.y)} Q${X(mx)} ${X(t.y + dir * 1.1)} ${X(t.x2)} ${X(t.y)} Q${X(mx)} ${X(t.y + dir * 0.8)} ${X(t.x1)} ${X(t.y)} Z`}
        fill={Paper.ink}
      />,
    );
  });

  if (spec.dynamic) {
    const st = layout.staves[layout.staves.length - 1];
    els.push(glyph('dyn', G.dynamics[spec.dynamic], layout.contentStart - 0.2, st.top + 4 + 3, Paper.ink));
  }

  if (ghostPos != null) {
    const st = layout.staves[0];
    const y = staffY(st.top, ghostPos);
    const gx = layout.contentStart + 1.5;
    for (let lp = -2; lp >= ghostPos; lp -= 2) {
      els.push(<Line key={`gl${lp}`} x1={X(gx - W.ledgerExt)} x2={X(gx + W.notehead + W.ledgerExt)} y1={X(staffY(st.top, lp))} y2={X(staffY(st.top, lp))} stroke={Paper.ink} strokeWidth={X(W.ledger)} />);
    }
    for (let lp = 10; lp <= ghostPos; lp += 2) {
      els.push(<Line key={`gl${lp}`} x1={X(gx - W.ledgerExt)} x2={X(gx + W.notehead + W.ledgerExt)} y1={X(staffY(st.top, lp))} y2={X(staffY(st.top, lp))} stroke={Paper.ink} strokeWidth={X(W.ledger)} />);
    }
    els.push(glyph('ghost', G.noteheadBlack, gx, y, Paper.active));
  }

  const svg = (
    <Svg width={width} height={height}>
      <SvgG>{els}</SvgG>
    </Svg>
  );

  return (
    <View style={style} onLayout={fit ? onLayout : undefined} testID={testID}>
      {(!fit || containerW > 0) &&
        (onStaffPress ? (
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="Staff. Tap a line or space to place a note."
            onPress={(e) => {
              // tap input is offered on single staves only
              const st = layout.staves[0];
              const y = e.nativeEvent.locationY / s;
              const pos = Math.max(-6, Math.min(14, Math.round((st.top + 4 - y) * 2)));
              onStaffPress(pos, 0);
            }}>
            {svg}
          </Pressable>
        ) : (
          svg
        ))}
    </View>
  );
}
