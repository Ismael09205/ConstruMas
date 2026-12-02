import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/presentation/components/app-text';
import { Icon, type IconName } from '@/shared/presentation/components/icon';
import { colors, outline, radius, spacing } from '@/shared/presentation/theme';

import type { Role } from '../domain/profile';

const ROLE_OPTIONS: { role: Role; title: string; description: string; icon: IconName }[] = [
  { role: 'vendor', title: 'Vendo', description: 'Publico lo que sobró de mis obras.', icon: 'store' },
  { role: 'customer', title: 'Compro', description: 'Busco materiales a buen precio.', icon: 'cart' },
];

type RolePickerProps = {
  selected: Role | null;
  onSelect: (role: Role) => void;
  error?: string;
};

/** Two Positivus cards: Grey while idle, Green with the offset shadow once picked. */
export function RolePicker({ selected, onSelect, error }: RolePickerProps) {
  return (
    <View style={styles.field}>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Quiero">
        {ROLE_OPTIONS.map((option) => {
          const isSelected = option.role === selected;
          return (
            <Pressable
              key={option.role}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${option.title}. ${option.description}`}
              onPress={() => onSelect(option.role)}
              style={({ pressed }) => [
                styles.tile,
                isSelected ? styles.tileSelected : styles.tileIdle,
                error && !selected ? styles.tileError : null,
                pressed && styles.pressed,
              ]}>
              <View style={styles.iconBadge}>
                <Icon name={option.icon} size={22} color={colors.green} />
              </View>
              <AppText variant="heading">{option.title}</AppText>
              <AppText variant="caption" style={styles.description}>
                {option.description}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {error ? <AppText variant="error">{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md - 4, paddingBottom: 5 },
  tile: { flex: 1, padding: spacing.md, borderRadius: radius.card - 6, ...outline, gap: spacing.sm, minHeight: 156 },
  tileIdle: { backgroundColor: colors.grey },
  tileSelected: { backgroundColor: colors.green, boxShadow: `0px 5px 0px 0px ${colors.dark}` },
  tileError: { borderColor: colors.error },
  iconBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
  description: { color: colors.dark },
  pressed: { opacity: 0.85 },
});
