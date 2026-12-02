import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '../theme';

export type TextVariant = 'display' | 'heading' | 'title' | 'body' | 'label' | 'caption' | 'price' | 'error';

export function AppText({ variant = 'body', style, ...rest }: TextProps & { variant?: TextVariant }) {
  return <Text style={[styles[variant], style]} {...rest} />;
}

// Positivus mobile scale: H1 43, H2 36, H3 26, H4 18, p 16/24 (Space Grotesk Medium / Regular).
// Display uses H2 mob because a 390 pt screen cannot fit H1 mob titles of real listings.
const styles = StyleSheet.create({
  display: { fontFamily: fonts.medium, fontSize: 36, lineHeight: 40, letterSpacing: -0.5, color: colors.dark },
  heading: { fontFamily: fonts.medium, fontSize: 26, lineHeight: 31, letterSpacing: -0.2, color: colors.dark },
  title: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 23, color: colors.dark },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.dark },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 18, color: colors.dark },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 17, color: colors.darkMuted },
  price: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24, letterSpacing: -0.3, color: colors.dark },
  error: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.error },
});
