import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';
import { AppText } from './app-text';

export type Choice<Value extends string> = { value: Value; label: string };

type ChoiceChipsProps<Value extends string> = {
  label?: string;
  choices: Choice<Value>[];
  selected: Value | null;
  onSelect: (value: Value) => void;
  error?: string;
  /** Wrap onto several lines instead of scrolling sideways. */
  wrap?: boolean;
};

/** Outlined options for form fields; the picked one turns Positivus Green. */
export function ChoiceChips<Value extends string>({ label, choices, selected, onSelect, error, wrap = false }: ChoiceChipsProps<Value>) {
  const chips = choices.map((choice) => {
    const isSelected = choice.value === selected;
    return (
      <Pressable
        key={choice.value}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        onPress={() => onSelect(choice.value)}
        style={({ pressed }) => [
          styles.chip,
          isSelected ? styles.chipSelected : styles.chipIdle,
          error && !isSelected ? styles.chipError : null,
          pressed && styles.pressed,
        ]}>
        <AppText style={styles.chipText}>{choice.label}</AppText>
      </Pressable>
    );
  });

  return (
    <View style={styles.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {label ? (
        <AppText variant="label" style={{ color: error ? colors.error : colors.dark }}>
          {label}
        </AppText>
      ) : null}
      {wrap ? (
        <View style={[styles.row, styles.wrap]}>{chips}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {chips}
        </ScrollView>
      )}
      {error ? <AppText variant="error">{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm, paddingBottom: 3 },
  wrap: { flexWrap: 'wrap' },
  chip: { borderRadius: radius.control, paddingHorizontal: spacing.md, paddingVertical: 9, borderWidth: 1, borderColor: colors.dark },
  chipIdle: { backgroundColor: colors.white },
  chipSelected: { backgroundColor: colors.green, boxShadow: `0px 3px 0px 0px ${colors.dark}` },
  chipError: { borderColor: colors.error },
  chipText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 18, color: colors.dark },
  pressed: { opacity: 0.75 },
});
