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

type Entry = { player: AudioPlayer; file: File; failed: boolean };
const players = new Map<string, Entry>();
let modeSet = false;

function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

/**
 * Rendered tones live in the document directory: Android clears the cache
 * directory under storage pressure, which used to leave some notes silent.
 */
function ensureFile(key: string, render: () => Float32Array): File {
  const file = new File(Paths.document, `oculus-${VERSION}-${key}.wav`);
  if (!file.exists) {
    file.create({ overwrite: true });
    file.writeSync(encodeWav(render()));
  }
  return file;
}

function createEntry(key: string, render: () => Float32Array): Entry {
  const file = ensureFile(key, render);
  const player = createAudioPlayer({ uri: file.uri });
  const entry: Entry = { player, file, failed: false };
  player.addListener('playbackStatusUpdate', (status) => {
    if ((status as { error?: string | null }).error) entry.failed = true;
  });
  players.set(key, entry);
  return entry;
}

/** A ready player for `key`, rebuilt if its file vanished or it hit an error. */
function playerFor(key: string, render: () => Float32Array): AudioPlayer {
  const entry = players.get(key);
  if (entry && !entry.failed && entry.file.exists) return entry.player;
  if (entry) {
    try {
      entry.player.remove();
    } catch {}
    players.delete(key);
  }
  return createEntry(key, render).player;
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
  players.forEach((e) => e.player.pause());
}
