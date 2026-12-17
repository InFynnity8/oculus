import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

/** Semantic icon set: SF Symbols on iOS, Material Symbols on Android & web. */
const ICONS = {
  learn: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
  practice: { ios: 'metronome.fill', android: 'timer', web: 'timer' },
  compose: { ios: 'music.quarternote.3', android: 'music_note', web: 'music_note' },
  profile: { ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' },
  flame: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' },
  bolt: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
  star: { ios: 'star.fill', android: 'star', web: 'star' },
  starEmpty: { ios: 'star', android: 'star_outline', web: 'star_outline' },
  lock: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  xmark: { ios: 'xmark', android: 'close', web: 'close' },
  xCircle: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  stop: { ios: 'stop.fill', android: 'stop', web: 'stop' },
  speaker: { ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' },
  ear: { ios: 'ear.fill', android: 'hearing', web: 'hearing' },
  eye: { ios: 'eye.fill', android: 'visibility', web: 'visibility' },
  music: { ios: 'music.note', android: 'music_note', web: 'music_note' },
  musicList: { ios: 'music.note.list', android: 'queue_music', web: 'queue_music' },
  piano: { ios: 'pianokeys', android: 'piano', web: 'piano' },
  book: { ios: 'book.fill', android: 'menu_book', web: 'menu_book' },
  trophy: { ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' },
  flag: { ios: 'flag.fill', android: 'flag', web: 'flag' },
  pencil: { ios: 'pencil', android: 'edit', web: 'edit' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  undo: { ios: 'arrow.uturn.backward', android: 'undo', web: 'undo' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  settings: { ios: 'gearshape.fill', android: 'settings', web: 'settings' },
  target: { ios: 'target', android: 'track_changes', web: 'track_changes' },
  timer: { ios: 'timer', android: 'timer', web: 'timer' },
  waveform: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
  hand: { ios: 'hand.tap.fill', android: 'touch_app', web: 'touch_app' },
  chart: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' },
  key: { ios: 'key.fill', android: 'key', web: 'key' },
  stack: { ios: 'square.stack.3d.up.fill', android: 'layers', web: 'layers' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  lightbulb: { ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' },
  arrowRight: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  save: { ios: 'square.and.arrow.down', android: 'save', web: 'save' },
  doc: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  circleDot: { ios: 'circle.circle.fill', android: 'radio_button_checked', web: 'radio_button_checked' },
} as const satisfies Record<string, Exclude<SymbolName, string>>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}) {
  return <SymbolView name={ICONS[name]} size={size} tintColor={color} style={style} weight="semibold" />;
}
