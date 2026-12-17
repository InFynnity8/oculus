/**
 * Tiny additive synthesizer that renders a soft, piano-like tone.
 * Harmonic partials with slight inharmonicity, a fast hammer attack and
 * per-partial exponential decay (upper partials die away first), which is
 * what gives a struck-string timbre. Used on every platform so the app ships
 * without any sample files.
 */
import { frequency } from '@/theory/pitch';

export const SAMPLE_RATE = 22050;

const PARTIALS = [1, 0.52, 0.32, 0.2, 0.12, 0.07, 0.04, 0.025];

export function renderPiano(midiNumber: number, seconds = 1.8): Float32Array {
  const f0 = frequency(midiNumber);
  const n = Math.floor(SAMPLE_RATE * seconds);
  const out = new Float32Array(n);
  // higher notes decay faster, like a real piano
  const baseDecay = 1.1 + Math.max(0, midiNumber - 48) * 0.045;
  const B = 0.0004; // inharmonicity coefficient
  const attack = Math.floor(SAMPLE_RATE * 0.004);
  const release = Math.floor(SAMPLE_RATE * 0.06);

  for (let k = 0; k < PARTIALS.length; k++) {
    const h = k + 1;
    const fk = f0 * h * Math.sqrt(1 + B * h * h);
    if (fk > SAMPLE_RATE / 2.2) break;
    const amp = PARTIALS[k] * (midiNumber > 84 ? 0.7 : 1);
    const decay = baseDecay * (1 + k * 0.55);
    const w = (2 * Math.PI * fk) / SAMPLE_RATE;
    for (let i = 0; i < n; i++) {
      out[i] += amp * Math.sin(w * i) * Math.exp((-decay * i) / SAMPLE_RATE);
    }
  }

  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const gain = peak > 0 ? 0.62 / peak : 0;
  for (let i = 0; i < n; i++) {
    let env = 1;
    if (i < attack) env = i / attack;
    else if (i > n - release) env = (n - i) / release;
    out[i] *= gain * env;
  }
  return out;
}

/** Short woodblock-style click for the metronome. */
export function renderClick(accent: boolean): Float32Array {
  const n = Math.floor(SAMPLE_RATE * 0.06);
  const out = new Float32Array(n);
  const f = accent ? 1760 : 1175;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 70) * (accent ? 0.9 : 0.65);
  }
  return out;
}

/** Encode mono float samples as a 16-bit PCM WAV file. */
export function encodeWav(samples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const dataLen = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + dataLen, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, dataLen, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}
