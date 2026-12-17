/**
 * Native audio engine (iOS / Android).
 *
 * Tones are synthesized once, written to the cache directory as WAV files and
 * played through expo-audio players (one per pitch, so chords and fast
 * passages can overlap naturally).
 */
import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';

import { encodeWav, renderClick, renderPiano } from './synth';

const VERSION = 'v1';
const players = new Map<string, AudioPlayer>();
let modeSet = false;

function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

function fileFor(key: string, render: () => Float32Array): string {
  const file = new File(Paths.cache, `oculus-${VERSION}-${key}.wav`);
  if (!file.exists) {
    file.create({ overwrite: true });
    file.writeSync(encodeWav(render()));
  }
  return file.uri;
}

function playerFor(key: string, render: () => Float32Array): AudioPlayer {
  let player = players.get(key);
  if (!player) {
    player = createAudioPlayer({ uri: fileFor(key, render) });
    players.set(key, player);
  }
  return player;
}

function trigger(player: AudioPlayer, volume: number) {
  player.volume = volume;
  player.seekTo(0).catch(() => {});
  player.play();
}

export function engineNote(midiNumber: number, volume: number) {
  ensureMode();
  trigger(playerFor(`p${midiNumber}`, () => renderPiano(midiNumber)), volume);
}

export function engineClick(accent: boolean, volume: number) {
  ensureMode();
  const key = accent ? 'click-a' : 'click';
  trigger(playerFor(key, () => renderClick(accent)), volume);
}

/** Render a range of notes ahead of time so the first tap is instant. */
export function enginePreload(midiNumbers: number[]) {
  ensureMode();
  for (const m of midiNumbers) playerFor(`p${m}`, () => renderPiano(m));
  playerFor('click-a', () => renderClick(true));
  playerFor('click', () => renderClick(false));
}

export function engineStopAll() {
  players.forEach((pl) => pl.pause());
}
