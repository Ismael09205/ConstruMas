import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '../theme';
import { AppText, type TextVariant } from './app-text';

export type HighlightTone = 'green' | 'white' | 'dark' | 'grey';

const TONES: Record<HighlightTone, { background: string; text: string }> = {
  green: { background: colors.green, text: colors.dark },
  white: { background: colors.white, text: colors.dark },
  dark: { background: colors.dark, text: colors.white },
  grey: { background: colors.grey, text: colors.dark },
};

type HighlightProps = {
  children: ReactNode;
  tone?: HighlightTone;
  variant?: TextVariant;
  accessibilityRole?: 'header' | 'text';
  style?: StyleProp<ViewStyle>;
};

/** Positivus "Label": text sitting on a solid block with 7 px corners (section headings, prices, tags). */
export function Highlight({ children, tone = 'green', variant = 'heading', accessibilityRole, style }: HighlightProps) {
  const { background, text } = TONES[tone];
  return (
    <View style={[styles.block, { backgroundColor: background }, style]}>
      <AppText variant={variant} accessibilityRole={accessibilityRole} style={{ color: text }}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { alignSelf: 'flex-start', paddingHorizontal: 7, borderRadius: radius.label },
});
