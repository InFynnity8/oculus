import { View } from 'react-native';

import { measureBeats, noteBeats, type NoteState, type ScoreSpec } from '@/theory/rhythm';

import { Score } from './Score';

/**
 * Lays a score out as systems (lines) of `barsPerLine` bars, like a printed
 * page. Clef and key signature repeat on every line; the time signature only
 * appears on the first. Indices passed in (cursor, states) refer to the
 * original note list.
 */
export function MultiScore({
  spec,
  barsPerLine = 2,
  cursor,
  states,
  space = 11,
}: {
  spec: ScoreSpec;
  barsPerLine?: number;
  cursor?: number | null;
  states?: (NoteState | undefined)[];
  space?: number;
}) {
  const time = spec.time;
  const lines: { start: number; end: number }[] = [];
  if (!time) {
    lines.push({ start: 0, end: spec.notes.length });
  } else {
    const perLine = measureBeats(time) * barsPerLine;
    let beats = 0;
    let start = 0;
    spec.notes.forEach((n, i) => {
      beats += noteBeats(n);
      if (beats >= perLine - 1e-6) {
        lines.push({ start, end: i + 1 });
        start = i + 1;
        beats = 0;
      }
    });
    if (start < spec.notes.length || lines.length === 0) lines.push({ start, end: spec.notes.length });
  }

  return (
    <View style={{ gap: 2 }}>
      {lines.map((ln, li) => (
        <Score
          key={li}
          space={space}
          cursor={cursor != null && cursor >= ln.start && cursor < ln.end ? cursor - ln.start : null}
          spec={{
            ...spec,
            hideTime: li > 0,
            barlines: !!time,
            finalBar: li === lines.length - 1 ? spec.finalBar : false,
            dynamic: li === 0 ? spec.dynamic : undefined,
            notes: spec.notes.slice(ln.start, ln.end).map((n, i) => (states?.[ln.start + i] ? { ...n, state: states[ln.start + i] } : n)),
          }}
        />
      ))}
    </View>
  );
}
