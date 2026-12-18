import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Text as SvgText } from 'react-native-svg';

import { PianoKeyboard } from '@/components/piano-keyboard';
import { AchievementToast } from '@/components/session-chrome';
import { haptic } from '@/components/ui/feedback';
import { Icon } from '@/components/ui/icon';
import { Button, Card, SegmentedControl } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { PaperCard, usePlayback } from '@/components/visual';
import { BottomTabInset, MaxContentWidth, MusicFont, Paper, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { G } from '@/notation/glyphs';
import { MultiScore } from '@/notation/MultiScore';
import { type AchievementId, type Composition, deleteComposition, saveComposition, useProgress } from '@/store/progress';
import { keyAlter, keyName } from '@/theory/harmony';
import { fromMidi, midi, type Pitch } from '@/theory/pitch';
import { DURATION_BEATS, type DurationType, measureBeats, noteBeats, type ScoreNote, type TimeSignature } from '@/theory/rhythm';

const KEYS = [0, 1, 2, -1, -2];
const TIMES: Record<string, TimeSignature> = { '44': { beats: 4, unit: 4 }, '34': { beats: 3, unit: 4 } };
const DURS: DurationType[] = ['w', 'h', 'q', '8'];

/** Spell a played key the way the chosen key signature expects. */
function spell(m: number, fifths: number): Pitch {
  const sharp = fromMidi(m, false);
  const flat = fromMidi(m, true);
  if (sharp.alter === 0) return sharp;
  if (fifths < 0) return flat;
  if (fifths > 0) return keyAlter(fifths, sharp.step) === 1 ? sharp : keyAlter(fifths, flat.step) === -1 ? flat : sharp;
  return sharp;
}

function splitMeasures(notes: ScoreNote[], time: TimeSignature): ScoreNote[][] {
  const mb = measureBeats(time);
  const out: ScoreNote[][] = [[]];
  let beats = 0;
  notes.forEach((n) => {
    out[out.length - 1].push(n);
    beats += noteBeats(n);
    if (beats >= mb - 1e-6) {
      out.push([]);
      beats = 0;
    }
  });
  if (out.length > 1 && out[out.length - 1].length === 0) out.pop();
  return out;
}

const newId = () => `c${Date.now().toString(36)}`;

export default function ComposeScreen() {
  const t = useTheme();
  const library = useProgress((s) => s.compositions);
  const labels = useProgress((s) => s.settings.keyboardLabels);
  const [doc, setDoc] = useState<Composition>(() => ({ id: newId(), title: 'Untitled melody', keyFifths: 0, time: TIMES['44'], tempo: 92, notes: [], updatedAt: Date.now() }));
  const [dur, setDur] = useState<DurationType>('q');
  const [dotted, setDotted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<AchievementId[]>([]);
  const pb = usePlayback();

  const mb = measureBeats(doc.time);
  const used = doc.notes.reduce((s, n) => s + noteBeats(n), 0);
  const left = mb - (used % mb || 0);
  // Durations (or a dot) that can never fit one bar of this time signature are unavailable.
  const fitsBar = (beats: number) => beats <= mb + 1e-6;
  const canDot = fitsBar(DURATION_BEATS[dur] * 1.5);
  const isDotted = dotted && canDot;
  const value = DURATION_BEATS[dur] * (isDotted ? 1.5 : 1);

  const flash = (m: string) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 2200);
  };

  const add = (pitch: Pitch | null) => {
    if (value > left + 1e-6) {
      haptic.error();
      flash(`Only ${left} beat${left === 1 ? '' : 's'} left in this bar — choose a shorter value.`);
      return;
    }
    setDoc({ ...doc, notes: [...doc.notes, { pitches: pitch ? [pitch] : [], duration: dur, dots: isDotted ? 1 : 0 }] });
  };

  const measures = splitMeasures(doc.notes, doc.time);
  const save = () => {
    const ids = saveComposition(doc);
    setUnlocked(ids);
    haptic.success();
    flash('Saved to your library.');
  };

  const confirmDelete = (c: Composition) => {
    if (Platform.OS === 'web') {
      deleteComposition(c.id);
      return;
    }
    Alert.alert('Delete composition?', `“${c.title}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteComposition(c.id) },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" testID="compose-screen">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
          <AppText variant="title" style={{ flex: 1 }}>
            Compose
          </AppText>
          <Button label="New" icon="plus" variant="secondary" size="md" onPress={() => setDoc({ ...doc, id: newId(), title: 'Untitled melody', notes: [] })} />
        </View>
        <TextInput
          value={doc.title}
          onChangeText={(title) => setDoc({ ...doc, title })}
          style={[styles.title, { color: t.text, borderColor: t.border, backgroundColor: t.surface }]}
          placeholder="Title"
          placeholderTextColor={t.textTertiary}
          testID="compose-title"
        />
        <View style={{ flexDirection: 'row', gap: Spacing.three }}>
          <View style={{ flex: 3 }}>
            <SegmentedControl
              options={KEYS.map((k) => ({ value: k, label: keyName(k).replace(' major', '') }))}
              value={doc.keyFifths}
              onChange={(k) => setDoc({ ...doc, keyFifths: k, notes: doc.notes.map((n) => ({ ...n, pitches: n.pitches.map((pt) => spell(midi(pt), k)) })) })}
            />
          </View>
          <View style={{ flex: 1.3 }}>
            <SegmentedControl
              options={[{ value: '44', label: '4/4' }, { value: '34', label: '3/4' }]}
              value={`${doc.time.beats}${doc.time.unit}`}
              onChange={(v) => {
                setDoc({ ...doc, time: TIMES[v], notes: [] });
                if (DURATION_BEATS[dur] > measureBeats(TIMES[v]) + 1e-6) setDur('h');
              }}
            />
          </View>
        </View>

        <PaperCard>
          <MultiScore
            space={9}
            spec={{ clef: 'treble', keyFifths: doc.keyFifths, time: doc.time, notes: doc.notes, finalBar: used > 0 && used % mb === 0 }}
            states={doc.notes.map((_, i) => (pb.index === i ? 'active' : undefined))}
          />
          <View style={styles.paperFooter}>
            <AppText variant="caption" tint="#8D8A99">
              {measures.length} bar{measures.length === 1 ? '' : 's'} · {left === mb ? 'new bar' : `${left} beat${left === 1 ? '' : 's'} left`}
            </AppText>
            <View style={{ flexDirection: 'row', gap: Spacing.two }}>
              <IconButton icon="undo" label="Undo" onPress={() => setDoc({ ...doc, notes: doc.notes.slice(0, -1) })} disabled={!doc.notes.length} />
              <IconButton
                icon={pb.playing ? 'stop' : 'play'}
                label="Play"
                onPress={() => (pb.playing ? pb.stop() : pb.play({ clef: 'treble', notes: doc.notes }, doc.tempo))}
                disabled={!doc.notes.length}
              />
            </View>
          </View>
        </PaperCard>

        {message && (
          <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.toast, { backgroundColor: t.surfaceAlt }]}>
            <AppText variant="caption" style={{ fontWeight: '700' }}>
              {message}
            </AppText>
          </Animated.View>
        )}
        <AchievementToast ids={unlocked} />

        <View style={styles.palette}>
          {DURS.map((d) => (
            <Pressable
              key={d}
              onPress={() => (haptic.tap(), setDur(d))}
              disabled={!fitsBar(DURATION_BEATS[d])}
              accessibilityLabel={`Duration ${d}`}
              accessibilityState={{ selected: dur === d, disabled: !fitsBar(DURATION_BEATS[d]) }}
              testID={`dur-${d}`}
              style={[
                styles.durBtn,
                { backgroundColor: dur === d ? t.primary : t.surface, borderColor: dur === d ? t.primary : t.border },
                !fitsBar(DURATION_BEATS[d]) && { opacity: 0.35 },
              ]}>
              <Svg width={36} height={44}>
                <SvgText x={10} y={34} fontFamily={MusicFont} fontSize={30} fill={dur === d ? '#fff' : t.text}>
                  {G.notes[d]}
                </SvgText>
              </Svg>
            </Pressable>
          ))}
          <Pressable
            onPress={() => setDotted(!dotted)}
            disabled={!canDot}
            accessibilityLabel="Dotted"
            accessibilityState={{ selected: isDotted, disabled: !canDot }}
            style={[styles.durBtn, { backgroundColor: isDotted ? t.primary : t.surface, borderColor: isDotted ? t.primary : t.border }, !canDot && { opacity: 0.35 }]}>
            <AppText variant="heading" tint={isDotted ? '#fff' : t.text}>
              ·
            </AppText>
          </Pressable>
          <Pressable onPress={() => add(null)} accessibilityLabel="Add rest" testID="add-rest" style={[styles.durBtn, { backgroundColor: t.surface, borderColor: t.border }]}>
            <Svg width={36} height={44}>
              <SvgText x={12} y={26} fontFamily={MusicFont} fontSize={30} fill={t.text}>
                {G.rests[dur]}
              </SvgText>
            </Svg>
          </Pressable>
        </View>

        <PianoKeyboard low={57} high={84} labels={labels} onPress={(m) => add(spell(m, doc.keyFifths))} height={150} />

        <View style={{ flexDirection: 'row', gap: Spacing.three }}>
          <Button label="Save" icon="save" onPress={save} disabled={!doc.notes.length} style={{ flex: 1 }} testID="compose-save" />
          <Button label="Clear" icon="trash" variant="secondary" onPress={() => setDoc({ ...doc, notes: [] })} disabled={!doc.notes.length} style={{ flex: 1 }} />
        </View>

        <Card style={{ gap: Spacing.two }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <Icon name="lightbulb" color={t.gold} size={20} />
            <AppText variant="subheading">Songwriter’s checklist</AppText>
          </View>
          <AppText variant="caption" color="textSecondary">
            Write 8 bars. Bars 1–4 ask a question (end on 2 or 5); bars 5–8 answer it (end on the tonic). Move mostly by step, save one leap for your high point, and repeat a rhythm so listeners can follow.
          </AppText>
        </Card>

        {library.length > 0 && (
          <View style={{ gap: Spacing.three }}>
            <AppText variant="heading">Your library</AppText>
            {library.map((c) => (
              <Card key={c.id} onPress={() => setDoc(c)} style={styles.libItem} accessibilityLabel={c.title}>
                <Icon name="doc" color={t.primary} />
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong">{c.title}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {keyName(c.keyFifths)} · {c.time.beats}/{c.time.unit} · {c.notes.length} notes
                  </AppText>
                </View>
                <Pressable onPress={() => confirmDelete(c)} hitSlop={10} accessibilityLabel={`Delete ${c.title}`}>
                  <Icon name="trash" size={18} color={t.textTertiary} />
                </Pressable>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function IconButton({ icon, label, onPress, disabled }: { icon: 'undo' | 'play' | 'stop'; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityLabel={label} style={[styles.iconBtn, disabled && { opacity: 0.4 }]} hitSlop={6}>
      <Icon name={icon} size={16} color={Paper.active} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.five, gap: Spacing.four, paddingBottom: BottomTabInset + 60, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  title: { borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, fontFamily: 'Jakarta-SemiBold' },
  paperFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E4EEFB', alignItems: 'center', justifyContent: 'center' },
  palette: { flexDirection: 'row', gap: Spacing.two, justifyContent: 'center' },
  durBtn: { flex: 1, maxWidth: 76, height: 54, borderRadius: Radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  toast: { padding: Spacing.three, borderRadius: Radius.md, alignItems: 'center' },
  libItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
});
