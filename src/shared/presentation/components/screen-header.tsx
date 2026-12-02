import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, screenPadding, spacing } from '../theme';
import { AppText } from './app-text';
import { Highlight } from './highlight';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** Action shown beside the subtitle (never beside the title, so the title keeps the full width). */
  trailing?: ReactNode;
  children?: ReactNode;
  /** "band": Grey block outlined in Dark with rounded bottom corners, to set the header apart from the list. */
  tone?: 'plain' | 'band';
};

/** Positivus section heading: the title on a Green label on its own line, then context and actions. */
export function ScreenHeader({ title, subtitle, trailing, children, tone = 'plain' }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, tone === 'band' && styles.band, { paddingTop: insets.top + spacing.md }]}>
      <Highlight variant="display" accessibilityRole="header">
        {title}
      </Highlight>
      {subtitle || trailing ? (
        <View style={styles.contextRow}>
          {subtitle ? (
            <AppText variant="body" style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : (
            <View style={styles.subtitle} />
          )}
          {trailing}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: screenPadding, paddingBottom: spacing.lg, gap: spacing.md },
  band: {
    backgroundColor: colors.grey,
    borderColor: colors.dark,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    marginHorizontal: -1,
    borderBottomLeftRadius: radius.sheet,
    borderBottomRightRadius: radius.sheet,
  },
  contextRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  subtitle: { flex: 1 },
});
