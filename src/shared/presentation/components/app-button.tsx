import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors, fonts, radius, spacing } from '../theme';
import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/** Positivus button variants: primary (Dark), secondary (outlined), accent (Green). */
type Variant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  isLoading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  /** Emphasised text on the right, e.g. the price on a purchase action. */
  accessory?: string;
  compact?: boolean;
  /** Overrides the spoken label when the visible title is shortened. */
  accessibilityLabel?: string;
};

const VARIANTS: Record<Variant, { background: string; foreground: string; border: string; accessory: string }> = {
  primary: { background: colors.dark, foreground: colors.white, border: colors.dark, accessory: colors.green },
  secondary: { background: 'transparent', foreground: colors.dark, border: colors.dark, accessory: colors.dark },
  accent: { background: colors.green, foreground: colors.dark, border: colors.dark, accessory: colors.dark },
  ghost: { background: 'transparent', foreground: colors.dark, border: 'transparent', accessory: colors.dark },
  danger: { background: 'transparent', foreground: colors.error, border: colors.error, accessory: colors.error },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const PRESSED_SCALE = 0.97;

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  icon,
  accessory,
  compact = false,
  accessibilityLabel,
}: AppButtonProps) {
  const { background, foreground, border, accessory: accessoryColor } = VARIANTS[variant];
  const isDisabled = disabled || isLoading;
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (accessory ? `${title}, ${accessory}` : title)}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      onPress={onPress}
      onPressIn={() => scale.set(withSpring(PRESSED_SCALE, { damping: 18, stiffness: 400 }))}
      onPressOut={() => scale.set(withSpring(1, { damping: 14, stiffness: 300 }))}
      disabled={isDisabled}
      style={[
        styles.button,
        compact && styles.compact,
        { backgroundColor: background, borderColor: border },
        isDisabled && styles.disabled,
        pressStyle,
      ]}>
      {isLoading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={[styles.row, accessory ? styles.spread : null]}>
          <View style={[styles.row, styles.shrink]}>
            {icon ? <Icon name={icon} size={compact ? 18 : 20} color={foreground} /> : null}
            <AppText numberOfLines={2} style={[styles.label, styles.shrink, compact && styles.compactLabel, { color: foreground }]}>
              {title}
            </AppText>
          </View>
          {accessory ? <AppText style={[styles.accessory, { color: accessoryColor }]}>{accessory}</AppText> : null}
        </View>
      )}
    </AnimatedPressable>
  );
}

// Positivus button: 20 px Regular label, 14 px corners, 20 x 35 padding (scaled for mobile).
const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: radius.control,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg + spacing.xs,
  },
  compact: { minHeight: 42, paddingHorizontal: spacing.md },
  disabled: { opacity: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  spread: { justifyContent: 'space-between' },
  label: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 24 },
  compactLabel: { fontSize: 15, lineHeight: 20 },
  // The title wraps between words when space runs out; the accessory (a price) never shrinks.
  shrink: { flexShrink: 1 },
  accessory: { flexShrink: 0, fontFamily: fonts.bold, fontSize: 20, lineHeight: 24, letterSpacing: -0.3 },
});
