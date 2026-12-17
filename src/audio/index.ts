import { midi, type Pitch } from '@/theory/pitch';
import { isRest, noteBeats, type ScoreNote } from '@/theory/rhythm';

import { engineClick, engineNote, enginePreload, engineStopAll } from './engine';

let enabled = true;
let masterVolume = 0.9;

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (!on) engineStopAll();
}

export function playMidi(n: number, volume = 1) {
  if (!enabled) return;
  engineNote(n, volume * masterVolume);
}

export function playPitch(pitch: Pitch, volume = 1) {
  playMidi(midi(pitch), volume);
}

export function playChord(pitches: Pitch[], arpeggiate = 0) {
  pitches.forEach((pt, i) => {
    if (arpeggiate > 0) setTimeout(() => playPitch(pt, 0.8), i * arpeggiate);
    else playPitch(pt, 0.75);
  });
}

export function click(accent = false) {
  if (!enabled) return;
  engineClick(accent, masterVolume);
}

export function preloadRange(low = 48, high = 84) {
  const list: number[] = [];
  for (let m = low; m <= high; m++) list.push(m);
  enginePreload(list);
}

export function stopAll() {
  engineStopAll();
}

export interface SequenceOptions {
  bpm: number;
  /** Called as each note starts. */
  onStep?: (index: number) => void;
  onDone?: () => void;
  /** Bars of metronome count-in before playback. */
  countInBeats?: number;
  metronome?: boolean;
  /** Beats per bar, used for metronome accents. */
  beatsPerBar?: number;
}

/**
 * Play a list of score notes in time. Returns a cancel function.
 * Uses absolute timestamps to avoid setTimeout drift accumulating.
 */
export function playSequence(notes: ScoreNote[], opts: SequenceOptions): () => void {
  const beatMs = 60000 / opts.bpm;
  const start = Date.now() + 60;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, Math.max(0, start + ms - Date.now())));

  const countIn = opts.countInBeats ?? 0;
  const bpb = opts.beatsPerBar ?? 4;
  for (let b = 0; b < countIn; b++) at(b * beatMs, () => click(b % bpb === 0));

  let t = countIn;
  const total = notes.reduce((s, n) => s + noteBeats(n), 0);
  if (opts.metronome) {
    for (let b = 0; b < Math.ceil(total); b++) at((countIn + b) * beatMs, () => click(b % bpb === 0));
  }
  notes.forEach((n, i) => {
    at(t * beatMs, () => {
      opts.onStep?.(i);
      if (!isRest(n)) n.pitches.forEach((pt) => playPitch(pt, n.pitches.length > 1 ? 0.75 : 1));
    });
    t += noteBeats(n);
  });
  at(t * beatMs, () => opts.onDone?.());

  return () => timers.forEach(clearTimeout);
}
