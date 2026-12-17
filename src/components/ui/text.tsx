import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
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
  return <Text style={[styles[variant], { color: tint ?? theme[color] }, align && { textAlign: align }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: { fontFamily: Fonts.serif, fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.5 },
  title: { fontFamily: Fonts.serif, fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15.5, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontSize: 15.5, lineHeight: 23, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  overline: { fontSize: 11.5, lineHeight: 15, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  number: { fontFamily: Fonts.rounded, fontSize: 22, lineHeight: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
