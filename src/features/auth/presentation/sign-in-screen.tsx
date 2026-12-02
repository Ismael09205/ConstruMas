import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useServices } from '@/shared/presentation/app-services';
import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { BrandLottie } from '@/shared/presentation/components/brand-lottie';
import { BrandMark } from '@/shared/presentation/components/brand-mark';
import { Card } from '@/shared/presentation/components/card';
import { Highlight } from '@/shared/presentation/components/highlight';
import { Icon } from '@/shared/presentation/components/icon';
import { KeyboardAwareForm } from '@/shared/presentation/components/keyboard-aware-form';
import { TextField } from '@/shared/presentation/components/text-field';
import { colors, radius, screenPadding, spacing } from '@/shared/presentation/theme';

import { authErrorMessage } from './auth-messages';

type FieldErrors = { email?: string; password?: string };

export function SignInScreen() {
  const { auth } = useServices();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<{ message: string; attempt: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  useEffect(() => {
    if (!failure) return;
    shake.set(withSequence(withTiming(-10, { duration: 55 }), withTiming(10, { duration: 55 }), withTiming(-5, { duration: 55 }), withTiming(0, { duration: 55 })));
  }, [failure, shake]);

  // On success the session provider swaps to the signed-in screens and plays the celebration.
  async function signIn() {
    const missing: FieldErrors = {
      email: email.trim() ? undefined : 'Escribe tu correo.',
      password: password ? undefined : 'Escribe tu contraseña.',
    };
    setFieldErrors(missing);
    if (missing.email || missing.password) return;

    setIsSubmitting(true);
    try {
      await auth.gateway.signIn(email, password);
    } catch (caught) {
      setFailure((previous) => ({ message: authErrorMessage(caught), attempt: (previous?.attempt ?? 0) + 1 }));
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAwareForm contentStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}>
      <BrandMark />

      <View style={styles.hero}>
        <AppText variant="display">Materiales que sobran,</AppText>
        <Highlight variant="display">obras que ahorran.</Highlight>
      </View>

      <Animated.View style={shakeStyle}>
        <Card tone="grey" style={styles.form}>
          <Highlight variant="heading" accessibilityRole="header">
            Inicia sesión
          </Highlight>
          {failure ? (
            <View style={styles.failure} accessibilityLiveRegion="assertive">
              <BrandLottie key={failure.attempt} name="loginError" size={52} />
              <AppText variant="error" style={styles.failureText}>
                {failure.message}
              </AppText>
            </View>
          ) : null}
          <TextField
            label="Correo"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            error={fieldErrors.email}
          />
          <TextField
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={signIn}
            error={fieldErrors.password}
          />
          <AppButton title="Iniciar sesión" onPress={signIn} isLoading={isSubmitting} />
        </Card>
      </Animated.View>

      <Pressable
        accessibilityRole="link"
        accessibilityLabel="¿No tienes cuenta? Crear una"
        onPress={() => router.push('/sign-up')}
        hitSlop={8}
        style={({ pressed }) => [styles.signUp, pressed && styles.pressed]}>
        <AppText variant="body">¿No tienes cuenta?</AppText>
        <View style={styles.signUpLink}>
          <AppText variant="title" style={styles.underline}>
            Crear una
          </AppText>
          <View style={styles.arrow}>
            <Icon name="arrow" size={14} color={colors.green} />
          </View>
        </View>
      </Pressable>
    </KeyboardAwareForm>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: screenPadding, gap: spacing.xl },
  hero: { gap: spacing.xs },
  form: { padding: spacing.lg - 4, gap: spacing.lg - 4 },
  failure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorSoft,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.error,
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  failureText: { flex: 1 },
  signUp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  signUpLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  underline: { textDecorationLine: 'underline' },
  arrow: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
