/**
 * Web audio engine: same synthesized tones, rendered into AudioBuffers and
 * played via the Web Audio API for sample-accurate, low-latency playback.
 */
import { renderClick, renderPiano, SAMPLE_RATE } from './synth';

let ctx: AudioContext | null = null;
const buffers = new Map<string, AudioBuffer>();
const live = new Set<AudioBufferSourceNode>();

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function bufferFor(c: AudioContext, key: string, render: () => Float32Array): AudioBuffer {
  let b = buffers.get(key);
  if (!b) {
    const data = render();
    b = c.createBuffer(1, data.length, SAMPLE_RATE);
    b.getChannelData(0).set(data);
    buffers.set(key, b);
  }
  return b;
}

function play(key: string, render: () => Float32Array, volume: number) {
  const c = context();
  if (!c) return;
  const src = c.createBufferSource();
  src.buffer = bufferFor(c, key, render);
  const gain = c.createGain();
  gain.gain.value = volume;
  src.connect(gain).connect(c.destination);
  src.onended = () => live.delete(src);
  live.add(src);
  src.start();
}

export function engineNote(midiNumber: number, volume: number) {
  play(`p${midiNumber}`, () => renderPiano(midiNumber), volume);
}

export function engineClick(accent: boolean, volume: number) {
  play(accent ? 'click-a' : 'click', () => renderClick(accent), volume);
}

export function enginePreload(midiNumbers: number[]) {
  // Buffers are cheap to render lazily on web; only warm the common ones
  // once a user gesture has created the context.
  if (!ctx) return;
  for (const m of midiNumbers) bufferFor(ctx, `p${m}`, () => renderPiano(m));
}

export function engineStopAll() {
  live.forEach((s) => {
    try {
      s.stop();
    } catch {
      // already stopped
    }
  });
  live.clear();
}
