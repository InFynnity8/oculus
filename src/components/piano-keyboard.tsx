import { useState } from 'react';
import { type LayoutChangeEvent, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { playMidi } from '@/audio';
import { haptic } from '@/components/ui/feedback';
import { fromMidi, isBlackKey, letterName, type NamingSystem } from '@/theory/pitch';

export type KeyMark = 'correct' | 'wrong' | 'hint' | 'active';

const MARK_COLORS: Record<KeyMark, { white: string; black: string }> = {
  correct: { white: '#8BE3B5', black: '#159E63' },
  wrong: { white: '#FFB0B8', black: '#E0384B' },
  hint: { white: '#CFE0FA', black: '#1F6FD1' },
  active: { white: '#E1ECFB', black: '#1A5DB3' },
};

export interface PianoKeyboardProps {
  low: number;
  high: number;
  onPress?: (midi: number) => void;
  marks?: Record<number, KeyMark>;
  labels?: boolean;
  naming?: NamingSystem;
  height?: number;
  disabled?: boolean;
  /** Plays the key's sound on press (default true). */
  sound?: boolean;
}

/**
 * react-native-web delays onPressIn by 50 ms and drops it entirely when the
 * pointer is released sooner (a quick click). Keys must sound instantly, so
 * remove the delay on web; native Pressability has no such delay.
 */
const instantPress = Platform.OS === 'web' ? ({ delayPressIn: 0 } as object) : {};

export function PianoKeyboard({ low, high, onPress, marks = {}, labels = true, naming = 'letters', height = 150, disabled, sound = true }: PianoKeyboardProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const whites: number[] = [];
  for (let m = low; m <= high; m++) if (!isBlackKey(m)) whites.push(m);
  const minWhite = 30;
  const whiteW = width > 0 ? Math.max(minWhite, width / whites.length) : minWhite;
  const totalW = whiteW * whites.length;
  const blackW = whiteW * 0.6;
  const blackH = height * 0.62;

  const press = (m: number) => {
    if (disabled) return;
    haptic.tap();
    if (sound) playMidi(m);
    onPress?.(m);
  };

  const keys = (
    <View style={{ width: totalW, height }}>
      {whites.map((m, i) => {
        const mark = marks[m];
        const pt = fromMidi(m);
        const label = labels ? (pt.step === 0 ? `${letterName(pt, naming)}${pt.octave}` : letterName(pt, naming)) : '';
        return (
          <Pressable
            key={m}
            testID={`key-${m}`}
            accessibilityRole="button"
            accessibilityLabel={`${letterName(pt, naming)}${pt.octave}`}
            {...instantPress}
            onPressIn={() => press(m)}
            style={({ pressed }) => [
              styles.white,
              {
                left: i * whiteW,
                width: whiteW,
                height,
                backgroundColor: mark ? MARK_COLORS[mark].white : pressed ? '#ECEAF3' : '#FFFFFF',
              },
            ]}>
            {!!label && <Text style={[styles.label, pt.step === 0 && styles.labelC]}>{label}</Text>}
          </Pressable>
        );
      })}
      {whites.map((m, i) => {
        const b = m + 1;
        if (b > high || !isBlackKey(b)) return null;
        const mark = marks[b];
        const pt = fromMidi(b);
        return (
          <Pressable
            key={b}
            testID={`key-${b}`}
            accessibilityRole="button"
            accessibilityLabel={`${letterName(pt, naming)}${pt.octave}`}
            {...instantPress}
            onPressIn={() => press(b)}
            style={({ pressed }) => [
              styles.black,
              {
                left: (i + 1) * whiteW - blackW / 2,
                width: blackW,
                height: blackH,
                backgroundColor: mark ? MARK_COLORS[mark].black : pressed ? '#3B3A4A' : '#17161F',
              },
            ]}
          />
        );
      })}
    </View>
  );

  return (
    <View onLayout={onLayout} style={[styles.frame, { height: height + 10 }]}>
      {width > 0 &&
        (totalW > width + 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: (totalW - width) / 2, y: 0 }}>
            {keys}
          </ScrollView>
        ) : (
          keys
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: '#1C1B26',
    borderRadius: 14,
    paddingTop: 6,
    paddingHorizontal: 0,
    overflow: 'hidden',
  },
  white: {
    position: 'absolute',
    top: 0,
    borderRightWidth: 1,
    borderColor: '#CFCBD9',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  black: {
    position: 'absolute',
    top: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    zIndex: 2,
    elevation: 2,
  },
  label: { fontSize: 11, fontFamily: 'Jakarta-SemiBold', color: '#8A879A' },
  labelC: { color: '#1F6FD1', fontFamily: 'Jakarta-ExtraBold' },
});
