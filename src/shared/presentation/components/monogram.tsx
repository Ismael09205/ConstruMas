import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '../theme';
import { AppText } from './app-text';

type MonogramProps = { name: string; size?: number; inverted?: boolean };

/** Initials avatar on a Green disc with the Positivus Dark outline; we do not store profile photos. */
export function Monogram({ name, size = 44, inverted = false }: MonogramProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: inverted ? colors.dark : colors.green },
      ]}>
      <AppText style={[styles.text, { fontSize: size * 0.38, color: inverted ? colors.green : colors.dark }]}>
        {initials(name)}
      </AppText>
    </View>
  );
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.dark },
  text: { fontFamily: fonts.medium },
});
