import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDuration } from '@/components/results-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Card, IconBadge, ProgressBar, SectionHeader, SegmentedControl } from '@/components/ui/primitives';
import { AppText } from '@/components/ui/text';
import { Accents, type AccentName, BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { lessonCount } from '@/curriculum/course';
import { useIsDark, useTheme } from '@/hooks/use-theme';
import { requestReminderPermission } from '@/notifications/reminders';
import {
  ACHIEVEMENTS,
  dayKey,
  liveStreak,
  rankFor,
  resetProgress,
  type Settings,
  updateSettings,
  useProgress,
} from '@/store/progress';
import { fullName, naturalsBetween, pitchKey } from '@/theory/pitch';

/** Blend two #rrggbb colors (t = 0 → a, 1 → b): a single-hue sequential ramp. */
function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

const DAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function ProfileScreen() {
  const t = useTheme();
  const xp = useProgress((s) => s.xp);
  const streak = useProgress(liveStreak);
  const longest = useProgress((s) => s.longestStreak);
  const totals = useProgress((s) => s.totals);
  const lessons = useProgress((s) => s.lessons);
  const achievements = useProgress((s) => s.achievements);
  const settings = useProgress((s) => s.settings);
  const rank = rankFor(xp);
  const accuracy = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;
  const done = Object.keys(lessons).length;

  const stats: { icon: IconName; label: string; value: string; color: string }[] = [
    { icon: 'flame', label: 'Day streak', value: `${streak}`, color: t.flame },
    { icon: 'trophy', label: 'Longest streak', value: `${longest}`, color: t.gold },
    { icon: 'target', label: 'Accuracy', value: `${accuracy}%`, color: t.success },
    { icon: 'eye', label: 'Notes read', value: totals.notesRead.toLocaleString(), color: t.primary },
    { icon: 'book', label: 'Lessons', value: `${done}/${lessonCount()}`, color: t.info },
    { icon: 'timer', label: 'Practice time', value: formatDuration(totals.practiceMs), color: t.textSecondary },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: t.background }} testID="profile-root">
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} testID="profile-screen">
        <Card style={styles.rankCard}>
          <View style={[styles.avatar, { backgroundColor: t.primarySoft, borderColor: t.primary }]}>
            <Icon name="music" size={34} color={t.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="overline" color="primary">
              Rank {rank.index + 1}
            </AppText>
            <AppText variant="title">{rank.name}</AppText>
            <ProgressBar value={rank.progress} color={t.gold} />
            <AppText variant="caption" color="textSecondary">
              {rank.next ? `${rank.toNext} XP to ${rank.next}` : 'Highest rank reached'} · {xp} XP total
            </AppText>
          </View>
        </Card>

        <View style={styles.stats}>
          {stats.map((s) => (
            <Card key={s.label} style={styles.stat}>
              <Icon name={s.icon} size={20} color={s.color} />
              <AppText variant="number">{s.value}</AppText>
              <AppText variant="caption" color="textSecondary">
                {s.label}
              </AppText>
            </Card>
          ))}
        </View>

        <SectionHeader title="This week" />
        <WeekChart />

        <SectionHeader title="Note mastery" />
        <MasteryMap clef="treble" low="C4" high="A5" />
        <MasteryMap clef="bass" low="E2" high="C4" />

        <SectionHeader title="Achievements" />
        <View style={styles.achievements}>
          {ACHIEVEMENTS.map((a) => {
            const got = !!achievements[a.id];
            return (
              <View key={a.id} style={[styles.achievement, { opacity: got ? 1 : 0.45 }]} accessibilityLabel={`${a.title}${got ? ', unlocked' : ', locked'}`}>
                <IconBadge icon={got ? (a.icon as IconName) : 'lock'} color={got ? t.gold : t.textTertiary} bg={got ? t.goldSoft : t.surfaceAlt} size={52} />
                <AppText variant="caption" align="center" style={{ fontWeight: '700', fontSize: 12, lineHeight: 16 }} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} textBreakStrategy="simple">
                  {a.title}
                </AppText>
              </View>
            );
          })}
        </View>

        <SectionHeader title="Settings" />
        <Card padded={false}>
          <SettingRow label="Appearance">
            <View style={{ width: 210 }}>
              <SegmentedControl
                options={[
                  { value: 'system', label: 'System' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ]}
                value={settings.theme}
                onChange={(theme) => updateSettings({ theme: theme as Settings['theme'] })}
                testIDPrefix="theme"
              />
            </View>
          </SettingRow>
          <SettingRow label="Accent colour">
            <AccentPicker value={settings.accent} onChange={(accent) => updateSettings({ accent })} />
          </SettingRow>
          {Platform.OS !== 'web' && (
            <>
              <ToggleRow
                label="Daily reminder"
                value={settings.reminder}
                onChange={async (on) => {
                  if (!on) return updateSettings({ reminder: false });
                  const ok = await requestReminderPermission();
                  if (ok) updateSettings({ reminder: true });
                  else
                    Alert.alert('Notifications are off', 'Allow notifications for Oculus in your phone’s settings to get practice reminders.');
                }}
              />
              {settings.reminder && (
                <View style={[styles.row, styles.stackRow, { borderBottomColor: t.border }]}>
                  <AppText variant="bodyStrong">Remind me at</AppText>
                  <ReminderTimes hour={settings.reminderHour} onChange={(reminderHour) => updateSettings({ reminderHour, reminderMinute: 0 })} />
                </View>
              )}
            </>
          )}
          <ToggleRow label="Sound" value={settings.sound} onChange={(sound) => updateSettings({ sound })} />
          {Platform.OS !== 'web' && <ToggleRow label="Haptics" value={settings.haptics} onChange={(haptics) => updateSettings({ haptics })} />}
          <ToggleRow label="Keyboard note labels" value={settings.keyboardLabels} onChange={(keyboardLabels) => updateSettings({ keyboardLabels })} />
          <SettingRow label="Note names">
            <View style={{ width: 170 }}>
              <SegmentedControl
                options={[
                  { value: 'letters', label: 'C D E' },
                  { value: 'solfege', label: 'Do Re Mi' },
                ]}
                value={settings.naming}
                onChange={(naming) => updateSettings({ naming: naming as Settings['naming'] })}
              />
            </View>
          </SettingRow>
          <SettingRow label="Note value terms">
            <View style={{ width: 170 }}>
              <SegmentedControl
                options={[
                  { value: 'us', label: 'Quarter' },
                  { value: 'uk', label: 'Crotchet' },
                ]}
                value={settings.britishTerms ? 'uk' : 'us'}
                onChange={(v) => updateSettings({ britishTerms: v === 'uk' })}
              />
            </View>
          </SettingRow>
          <SettingRow label="Daily goal">
            <View style={{ width: 210 }}>
              <SegmentedControl options={[20, 30, 50, 80].map((v) => ({ value: v, label: `${v}` }))} value={settings.dailyGoal} onChange={(dailyGoal) => updateSettings({ dailyGoal })} />
            </View>
          </SettingRow>
          <Pressable
            style={styles.row}
            onPress={() => {
              const run = () => resetProgress();
              if (Platform.OS === 'web') {
                if (window.confirm('Reset all progress? This cannot be undone.')) run();
              } else
                Alert.alert('Reset all progress?', 'Lessons, XP, streaks and statistics will be cleared. Settings are kept.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Reset', style: 'destructive', onPress: run },
                ]);
            }}>
            <AppText variant="bodyStrong" color="danger">
              Reset progress
            </AppText>
          </Pressable>
        </Card>
        <AppText variant="caption" color="textTertiary" align="center">
          Oculus · Music engraving uses the Bravura font (SIL OFL)
        </AppText>
      </ScrollView>
    </SafeAreaView>
    </View>
  );
}

function WeekChart() {
  const t = useTheme();
  const byDay = useProgress((s) => s.xpByDay);
  const goal = useProgress((s) => s.settings.dailyGoal);
  const [picked, setPicked] = useState<number | null>(null);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: dayKey(d), label: DAY[d.getDay()], xp: byDay[dayKey(d)] ?? 0 };
  });
  const max = Math.max(goal, ...days.map((d) => d.xp));
  const H = 120;
  const total = days.reduce((s, d) => s + d.xp, 0);
  return (
    <Card style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <AppText variant="number">{total}</AppText>
        <AppText variant="caption" color="textSecondary">
          XP in the last 7 days
        </AppText>
      </View>
      <View style={{ height: H + 22 }}>
        {/* goal reference line */}
        <View style={[styles.goalLine, { bottom: 22 + (goal / max) * (H - 18), borderColor: t.border }]} />
        <View style={styles.bars}>
          {days.map((d, i) => {
            const today = i === 6;
            const show = picked === i || (picked === null && today);
            return (
              <Pressable key={d.key} style={styles.barCol} onPress={() => setPicked(picked === i ? null : i)} accessibilityLabel={`${d.label}: ${d.xp} XP`} hitSlop={4}>
                <View style={{ height: H, justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
                  {show && (
                    <AppText variant="caption" style={{ fontWeight: '800', marginBottom: 2 }}>
                      {d.xp}
                    </AppText>
                  )}
                  <View
                    style={{
                      width: '58%',
                      height: Math.max(d.xp > 0 ? 4 : 2, (d.xp / max) * (H - 18)),
                      backgroundColor: d.xp > 0 ? t.primary : t.surfaceAlt,
                      opacity: picked === null || picked === i ? 1 : 0.45,
                      borderTopLeftRadius: 4,
                      borderTopRightRadius: 4,
                    }}
                  />
                </View>
                <AppText variant="caption" color={today ? 'text' : 'textTertiary'} style={{ fontWeight: today ? '800' : '600', marginTop: 4 }}>
                  {d.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="caption" color="textTertiary" style={[styles.goalLabel, { bottom: 24 + (goal / max) * (H - 18), backgroundColor: t.surface }]}>
          goal {goal}
        </AppText>
      </View>
    </Card>
  );
}

function MasteryMap({ clef, low, high }: { clef: 'treble' | 'bass'; low: string; high: string }) {
  const t = useTheme();
  const stats = useProgress((s) => s.noteStats);
  const naming = useProgress((s) => s.settings.naming);
  const notes = naturalsBetween(low, high);
  return (
    <Card style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AppText variant="subheading">{clef === 'treble' ? 'Treble clef' : 'Bass clef'}</AppText>
        <AppText variant="caption" color="textTertiary">
          darker = more accurate
        </AppText>
      </View>
      <View style={styles.heat}>
        {notes.map((pt) => {
          const st = stats[`${clef}:${pitchKey(pt)}`];
          const acc = st ? st.correct / st.seen : null;
          // single-hue sequential ramp: opacity of the accent colour by accuracy
          const alpha = acc === null ? 0 : 0.18 + acc * 0.82;
          return (
            <View
              key={pitchKey(pt)}
              style={[styles.cell, { backgroundColor: acc === null ? t.surfaceAlt : mix(t.surface, t.primary, alpha) }]}
              accessibilityLabel={`${fullName(pt)}: ${acc === null ? 'not practised' : `${Math.round(acc * 100)}% accurate`}`}>
              <AppText variant="caption" tint={acc !== null && alpha > 0.55 ? '#fff' : t.text} style={{ fontWeight: '700', fontSize: 11.5 }}>
                {fullName(pt, naming)}
              </AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

function AccentPicker({ value, onChange }: { value: AccentName; onChange: (a: AccentName) => void }) {
  const t = useTheme();
  const dark = useIsDark();
  return (
    <View style={styles.swatches}>
      {(Object.keys(Accents) as AccentName[]).map((name) => {
        const color = Accents[name][dark ? 'dark' : 'light'].primary;
        const selected = name === value;
        return (
          <Pressable
            key={name}
            testID={`accent-${name}`}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={Accents[name].label}
            onPress={() => onChange(name)}
            hitSlop={4}
            style={[styles.swatchRing, { borderColor: selected ? color : 'transparent' }]}>
            <View style={[styles.swatch, { backgroundColor: color }]}>{selected && <Icon name="check" size={14} color={t.onPrimary} />}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

const REMINDER_HOURS = [8, 12, 17, 19, 21];

function ReminderTimes({ hour, onChange }: { hour: number; onChange: (h: number) => void }) {
  const t = useTheme();
  return (
    <View style={styles.times}>
      {REMINDER_HOURS.map((h) => {
        const on = h === hour;
        return (
          <Pressable
            key={h}
            testID={`reminder-${h}`}
            onPress={() => onChange(h)}
            style={[styles.time, { backgroundColor: on ? t.primary : t.surfaceAlt }]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}>
            <AppText variant="caption" style={{ color: on ? t.onPrimary : t.textSecondary, fontWeight: '700' }}>
              {h % 12 === 0 ? 12 : h % 12}
              {h < 12 ? 'am' : 'pm'}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: t.border }]}>
      <AppText variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </AppText>
      {children}
    </View>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  return (
    <SettingRow label={label}>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: t.primary, false: t.surfaceAlt }} thumbColor="#fff" accessibilityLabel={label} />
    </SettingRow>
  );
}

const styles = StyleSheet.create({
  swatches: { flexDirection: 'row', gap: 6 },
  swatchRing: { padding: 2, borderRadius: 18, borderWidth: 2 },
  swatch: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stackRow: { flexDirection: 'column', alignItems: 'stretch', gap: Spacing.two },
  times: { flexDirection: 'row', gap: 6 },
  time: { flex: 1, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 6, borderRadius: Radius.pill },
  scroll: { padding: Spacing.five, gap: Spacing.four, paddingBottom: BottomTabInset + 60, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  rankCard: { flexDirection: 'row', gap: Spacing.four, alignItems: 'center' },
  avatar: { width: 76, height: 76, borderRadius: 38, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  stat: { flexBasis: '30%', flexGrow: 1, gap: 4, paddingVertical: Spacing.four },
  bars: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, flexDirection: 'row' },
  barCol: { flex: 1, alignItems: 'center' },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  goalLabel: { position: 'absolute', left: 0, fontSize: 10, paddingRight: 4 },
  heat: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: 46, height: 34, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  achievements: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three, justifyContent: 'space-between' },
  achievement: { width: '22%', alignItems: 'center', gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'transparent' },
});
