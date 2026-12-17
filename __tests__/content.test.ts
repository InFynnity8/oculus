/**
 * Content integrity: every lesson and trainer must generate valid,
 * answerable questions. Catches typos in pitch pools and broken specs.
 */
import { describe, expect, it, jest } from '@jest/globals';

import { COURSE, isLessonUnlocked, nextLesson } from '@/curriculum/course';
import { notes } from '@/curriculum/dsl';
import { REPERTOIRE } from '@/curriculum/repertoire';
import { generate } from '@/exercises/generators';
import type { Question } from '@/exercises/types';
import { layoutScore } from '@/notation/layout';
import { measureBeats, totalBeats } from '@/theory/rhythm';
import { TRAINERS } from '@/trainers/trainers';

jest.mock('@/store/storage', () => ({ readItem: () => null, writeItem: () => {} }));
jest.mock('@/audio', () => ({ setSoundEnabled: () => {} }));

const ctx = { naming: 'letters' as const, british: false };

function assertAnswerable(q: Question, where: string) {
  const input = q.input;
  expect(q.prompt.length).toBeGreaterThan(3);
  switch (input.type) {
    case 'choices': {
      const ids = input.options.map((o) => o.id);
      expect(ids).toContain(input.answer);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(2);
      break;
    }
    case 'keyboard':
      expect(input.answer.length).toBeGreaterThan(0);
      input.answer.forEach((m) => {
        if (m < input.low || m > input.high) throw new Error(`${where}: key ${m} outside ${input.low}-${input.high}`);
      });
      break;
    case 'sequence':
      input.spec.notes.forEach((n) =>
        n.pitches.forEach((pt) => {
          const m = 12 * (pt.octave + 1) + [0, 2, 4, 5, 7, 9, 11][pt.step] + pt.alter;
          if (m < input.low || m > input.high) throw new Error(`${where}: note ${m} outside keyboard`);
        }),
      );
      break;
    default:
      break;
  }
  if (q.visual?.type === 'score') expect(() => layoutScore(q.visual!.type === 'score' ? q.visual!.spec : ({} as never))).not.toThrow();
}

describe('course', () => {
  it('has unique lesson ids', () => {
    const ids = COURSE.flatMap((u) => u.lessons.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(50);
  });

  it.each(COURSE.map((u) => [u.title, u] as const))('%s generates valid questions', (_, unit) => {
    unit.lessons.forEach((lesson) =>
      lesson.steps.forEach((step) => {
        if (step.kind === 'teach') {
          expect(step.body.length).toBeGreaterThan(20);
          if (step.visual?.type === 'score') {
            const spec = step.visual.spec;
            expect(() => layoutScore(spec)).not.toThrow();
          }
          return;
        }
        for (let i = 0; i < 25; i++) assertAnswerable(generate(step.spec, ctx), `${lesson.id}`);
      }),
    );
  });

  it('teaching examples with time signatures have complete bars', () => {
    COURSE.forEach((u) =>
      u.lessons.forEach((l) =>
        l.steps.forEach((s) => {
          if (s.kind === 'teach' && s.visual?.type === 'score' && s.visual.spec.time && s.visual.spec.notes.length) {
            const mb = measureBeats(s.visual.spec.time);
            const total = totalBeats(s.visual.spec.notes);
            expect([l.id, total % mb]).toEqual([l.id, 0]);
          }
        }),
      ),
    );
  });

  it('unlocks lessons in order and respects placement', () => {
    expect(isLessonUnlocked('u1-alphabet', {}, 'new')).toBe(true);
    expect(isLessonUnlocked('u1-staff', {}, 'new')).toBe(false);
    expect(isLessonUnlocked('u1-staff', { 'u1-alphabet': 1 }, 'new')).toBe(true);
    expect(isLessonUnlocked('u3-pulse', {}, 'some')).toBe(true);
    expect(nextLesson({}, 'new').id).toBe('u1-alphabet');
  });
});

describe('trainers', () => {
  it.each(TRAINERS.map((t) => [t.title, t] as const))('%s works with every option', (_, tr) => {
    // try each option value against defaults
    const defaults = Object.fromEntries(tr.options.map((o) => [o.key, o.default]));
    tr.options.forEach((o) =>
      o.choices.forEach((c) => {
        const specs = tr.specs({ ...defaults, [o.key]: c.value });
        specs.forEach((spec) => {
          for (let i = 0; i < 10; i++) assertAnswerable(generate(spec, ctx), `${tr.id}:${o.key}=${c.value}`);
        });
      }),
    );
  });
});

describe('repertoire', () => {
  it.each(REPERTOIRE.map((r) => [r.title, r] as const))('%s has complete bars', (_, piece) => {
    const ns = notes(piece.src);
    expect(totalBeats(ns) % measureBeats(piece.time)).toBe(0);
    expect(() => layoutScore({ clef: piece.clef, keyFifths: piece.keyFifths, time: piece.time, notes: ns })).not.toThrow();
  });
});

describe('engraving layout', () => {
  it('beams eighth notes inside a beat and adds ledger lines', () => {
    const l = layoutScore({ clef: 'treble', time: { beats: 4, unit: 4 }, notes: notes('C4:8 E4:8 G4:q A5:h') });
    expect(l.beams.length).toBe(1);
    expect(l.notes[0].heads[0].ledgers.length).toBe(1); // middle C
    expect(l.notes[3].heads[0].ledgers.length).toBe(1); // A5
  });

  it('shows accidentals only where the key signature does not cover them', () => {
    const l = layoutScore({ clef: 'treble', keyFifths: 1, time: { beats: 4, unit: 4 }, notes: notes('F#4:q F4:q F4:q F#4:q') });
    expect(l.notes.map((n) => n.heads[0].accidental)).toEqual([null, 'natural', null, 1]);
  });
});
