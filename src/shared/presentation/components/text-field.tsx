import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, fonts, radius, spacing } from '../theme';
import { AppText } from './app-text';
import { BrandLottie } from './brand-lottie';
import { Icon } from './icon';
import { useFormFieldFocus } from './keyboard-aware-form';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  /** Rendered inside the field, before the text (e.g. a search icon). */
  leading?: ReactNode;
  /** Keeps the label for screen readers only, e.g. a search box whose placeholder says enough. */
  hideLabel?: boolean;
};

const SHAKE_DISTANCE = 6;
const SHAKE_STEP_MS = 50;

/** Positivus form field: white box with a Dark outline that gains a Green glow on focus; shakes on a new error. */
export function TextField({
  label,
  error,
  leading,
  hideLabel = false,
  secureTextEntry = false,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [isSecretVisible, setIsSecretVisible] = useState(false);
  const fieldRef = useRef<View>(null);
  const announceFocus = useFormFieldFocus();
  const [isFocused, setIsFocused] = useState(false);
  const focus = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    focus.set(withTiming(isFocused ? 1 : 0, { duration: 180 }));
  }, [isFocused, focus]);

  useEffect(() => {
    if (!error) return;
    shake.set(
      withSequence(
        withTiming(-SHAKE_DISTANCE, { duration: SHAKE_STEP_MS }),
        withTiming(SHAKE_DISTANCE, { duration: SHAKE_STEP_MS }),
        withTiming(-SHAKE_DISTANCE / 2, { duration: SHAKE_STEP_MS }),
        withTiming(0, { duration: SHAKE_STEP_MS }),
      ),
    );
  }, [error, shake]);

  const hasError = Boolean(error);
  const boxStyle = useAnimatedStyle(() => ({
    borderColor: hasError ? colors.error : colors.dark,
    boxShadow: `0px ${4 * focus.get()}px 0px 0px ${hasError ? colors.error : colors.green}`,
  }));
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  return (
    <Animated.View ref={fieldRef} style={[styles.field, shakeStyle]}>
      {hideLabel ? null : (
        <AppText variant="label" style={{ color: hasError ? colors.error : colors.dark }}>
          {label}
        </AppText>
      )}
      <Animated.View style={[styles.inputRow, boxStyle]}>
        {leading}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.darkMuted}
          cursorColor={colors.dark}
          selectionColor={colors.dark}
          style={[styles.input, style]}
          onFocus={(event) => {
            setIsFocused(true);
            announceFocus(fieldRef);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
          secureTextEntry={secureTextEntry && !isSecretVisible}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSecretVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setIsSecretVisible((visible) => !visible)}
            hitSlop={10}
            style={({ pressed }) => [styles.reveal, pressed && styles.revealPressed]}>
            <Icon name={isSecretVisible ? 'eyeOff' : 'eye'} size={20} color={colors.dark} />
          </Pressable>
        ) : null}
      </Animated.View>
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <BrandLottie key={error} name="fieldWarning" size={18} />
          <AppText variant="error" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.control,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md + 2,
  },
  input: {
    flex: 1,
    minHeight: 54,
    paddingVertical: spacing.md - 2,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.dark,
  },
  reveal: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.sm },
  revealPressed: { opacity: 0.6 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingTop: 2 },
  errorText: { flex: 1 },
});
