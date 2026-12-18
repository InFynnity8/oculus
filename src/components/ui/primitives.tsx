import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode, useEffect } from 'react';
import { ActivityIndicator, Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { haptic } from './feedback';
import { Icon, type IconName } from './icon';
import { AppText } from './text';

// ---------------------------------------------------------------- Button

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'gold' | 'onColor';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  size = 'lg',
  style,
  testID,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const t = useTheme();
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const palette: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: t.primary, fg: t.onPrimary },
    secondary: { bg: t.surface, fg: t.text, border: t.border },
    ghost: { bg: 'transparent', fg: t.primary },
    success: { bg: t.success, fg: '#FFFFFF' },
    danger: { bg: t.danger, fg: '#FFFFFF' },
    gold: { bg: t.gold, fg: '#1B1405' },
    /** White button for use on coloured hero cards, in either theme. */
    onColor: { bg: '#FFFFFF', fg: '#10201A' },
  };
  const c = palette[variant];
  return (
    <Animated.View style={[anim, style]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled || loading}
        onPressIn={() => scale.set(withSpring(0.97, { damping: 20, stiffness: 400 }))}
        onPressOut={() => scale.set(withSpring(1, { damping: 14, stiffness: 300 }))}
        onPress={() => {
          haptic.light();
          onPress?.();
        }}
        style={[
          styles.button,
          size === 'md' && styles.buttonMd,
          { backgroundColor: c.bg, borderColor: c.border ?? 'transparent', opacity: disabled ? 0.45 : 1 },
          variant !== 'ghost' && variant !== 'secondary' && styles.buttonShadow,
        ]}>
        {loading ? (
          <ActivityIndicator color={c.fg} />
        ) : (
          <>
            {icon && <Icon name={icon} size={size === 'md' ? 16 : 18} color={c.fg} />}
            <AppText variant="bodyStrong" tint={c.fg} style={size === 'md' ? { fontSize: 14.5 } : { fontSize: 16.5 }}>
              {label}
            </AppText>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------- Card

export function Card({
  children,
  style,
  onPress,
  padded = true,
  testID,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  padded?: boolean;
  testID?: string;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const base = [styles.card, { backgroundColor: t.surface, borderColor: t.border }, padded && { padding: Spacing.four }, style];
  if (!onPress) return <View style={base} testID={testID}>{children}</View>;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [base, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}

export function GradientCard({ children, colors, style }: { children: ReactNode; colors: [string, string, ...string[]]; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, styles.gradient, style]}>
      {children}
    </LinearGradient>
  );
}

// ---------------------------------------------------------------- Progress

export function ProgressBar({ value, color, track, height = 8, style }: { value: number; color?: string; track?: string; height?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const w = useSharedValue(0);
  useEffect(() => {
    w.set(withTiming(Math.max(0, Math.min(1, value)), { duration: 450 }));
  }, [value, w]);
  const anim = useAnimatedStyle(() => ({ width: `${w.get() * 100}%` }));
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: track ?? t.surfaceAlt, overflow: 'hidden' }, style]}>
      <Animated.View style={[{ height, borderRadius: height, backgroundColor: color ?? t.primary }, anim]} />
    </View>
  );
}

export function Ring({ value, size = 56, stroke = 6, color, track, children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? t.surfaceAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? t.primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - v)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

// ---------------------------------------------------------------- Chips / misc

export function Chip({ icon, label, color, bg, testID }: { icon?: IconName; label: string; color: string; bg: string; testID?: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]} testID={testID}>
      {icon && <Icon name={icon} size={15} color={color} />}
      <AppText variant="caption" tint={color} style={{ fontWeight: '800' }}>
        {label}
      </AppText>
    </View>
  );
}

const STAR_PATH = 'M12 2.6l2.83 5.74 6.33.92-4.58 4.47 1.08 6.31L12 17.06l-5.66 2.98 1.08-6.31L2.84 9.26l6.33-.92L12 2.6z';

/** A five-point star drawn as SVG so it renders filled on every platform. */
export function StarIcon({ filled, size = 14, color, emptyColor }: { filled: boolean; size?: number; color: string; emptyColor: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={STAR_PATH}
        fill={filled ? color : 'none'}
        stroke={filled ? color : emptyColor}
        strokeWidth={filled ? 1 : 1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Stars({ count, size = 14, gap = 2 }: { count: number; size?: number; gap?: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap }} accessibilityLabel={`${count} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <StarIcon key={i} filled={i < count} size={size} color={t.gold} emptyColor={t.textTertiary} />
      ))}
    </View>
  );
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  testIDPrefix,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  testIDPrefix?: string;
}) {
  const t = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: t.surfaceAlt }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            testID={testIDPrefix ? `${testIDPrefix}-${o.value}` : undefined}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              haptic.tap();
              onChange(o.value);
            }}
            style={[styles.segmentItem, active && { backgroundColor: t.primarySoft, borderColor: t.primary, ...styles.segmentActive }]}>
            <AppText variant="caption" color={active ? 'primary' : 'textSecondary'} style={{ fontWeight: active ? '800' : '600' }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="heading">{title}</AppText>
      {action && (
        <Pressable onPress={onAction} hitSlop={8}>
          <AppText variant="caption" color="primary" style={{ fontWeight: '700' }}>
            {action}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

export function IconBadge({ icon, color, bg, size = 40 }: { icon: IconName; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.5} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.six,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1,
  },
  buttonMd: { minHeight: 42, borderRadius: Radius.md, paddingHorizontal: Spacing.four },
  buttonShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderCurve: 'continuous',
  },
  gradient: { borderWidth: 0, padding: Spacing.five, overflow: 'hidden' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  segment: { flexDirection: 'row', borderRadius: Radius.md, padding: 3, gap: 3 },
  segmentItem: { flex: 1, paddingVertical: 8, borderRadius: Radius.sm + 1, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent' },
  segmentActive: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.three },
});
