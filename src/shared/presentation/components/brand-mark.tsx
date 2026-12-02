import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '../theme';
import { AppText } from './app-text';

type BrandMarkProps = { onDark?: boolean; size?: number };

/** Logo in the Positivus manner: a solid geometric mark next to the wordmark. */
export function BrandMark({ onDark = false, size = 24 }: BrandMarkProps) {
  const ink = onDark ? colors.white : colors.dark;
  const markSize = size * 0.7;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="ConstruMas">
      <View style={[styles.mark, { width: markSize, height: markSize, backgroundColor: ink }]}>
        <View style={[styles.core, { width: markSize * 0.42, height: markSize * 0.42 }]} />
      </View>
      <AppText style={[styles.word, { color: ink, fontSize: size, lineHeight: size * 1.2 }]}>ConstruMas</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { transform: [{ rotate: '45deg' }], borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  core: { backgroundColor: colors.green, borderRadius: 1 },
  word: { fontFamily: fonts.bold, letterSpacing: -0.5 },
});
