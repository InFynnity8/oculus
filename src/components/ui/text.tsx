import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { fontFor, Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type TextVariant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'bodyStrong' | 'caption' | 'overline' | 'number';

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: ThemeColor;
  /** Override with a literal color. */
  tint?: string;
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', color = 'text', tint, align, style, ...rest }: AppTextProps) {
  const theme = useTheme();
  return <Text style={[withFamily(StyleSheet.flatten([styles[variant], style]) as TextStyle), { color: tint ?? theme[color] }, align && { textAlign: align }]} {...rest} />;
}

const SERIF = new Set(['Fraunces-SemiBold', 'Fraunces-Bold']);

/**
 * Resolves the bundled family for the final weight, so `style={{ fontWeight: '800' }}`
 * overrides still pick the right face. Other families (e.g. Bravura) pass through.
 */
export function withFamily(flat: TextStyle | null | undefined): TextStyle {
  const f = flat ?? {};
  const family = f.fontFamily;
  if (family && !family.startsWith('Jakarta-') && !SERIF.has(family)) return f;
  return { ...f, fontFamily: fontFor(f.fontWeight, !!family && SERIF.has(family)), fontWeight: undefined };
}

const styles = StyleSheet.create({
  display: { fontFamily: Fonts.serif, fontSize: 34, lineHeight: 42, fontWeight: '600', letterSpacing: -0.6 },
  title: { fontFamily: Fonts.serif, fontSize: 27, lineHeight: 34, fontWeight: '600', letterSpacing: -0.4 },
  heading: { fontFamily: Fonts.sans, fontSize: 19, lineHeight: 25, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontFamily: Fonts.sans, fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontFamily: Fonts.sans, fontSize: 15.5, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontFamily: Fonts.sans, fontSize: 15.5, lineHeight: 23, fontWeight: '600' },
  caption: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 18, fontWeight: '500' },
  overline: { fontFamily: Fonts.sans, fontSize: 11.5, lineHeight: 15, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  number: { fontFamily: Fonts.sans, fontSize: 22, lineHeight: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
