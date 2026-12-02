import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useServices } from '@/shared/presentation/app-services';
import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { BrandLottie } from '@/shared/presentation/components/brand-lottie';
import { Highlight } from '@/shared/presentation/components/highlight';
import { KeyboardAwareForm } from '@/shared/presentation/components/keyboard-aware-form';
import { TextField } from '@/shared/presentation/components/text-field';
import { colors, screenPadding, spacing } from '@/shared/presentation/theme';

import { InvalidSignUpError } from '../application/sign-up';
import type { Role, SignUpIssues } from '../domain/profile';
import { SIGN_UP_ISSUE_MESSAGES, authErrorMessage } from './auth-messages';
import { RolePicker } from './role-picker';

export function SignUpScreen() {
  const { auth } = useServices();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [issues, setIssues] = useState<SignUpIssues>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  async function signUp() {
    setIsSubmitting(true);
    setIssues({});
    setError(null);
    try {
      const outcome = await auth.signUp.execute({ fullName, email, password, role: (role ?? '') as Role });
      if (outcome === 'confirmation_required') setNeedsConfirmation(true);
    } catch (caught) {
      if (caught instanceof InvalidSignUpError) setIssues(caught.issues);
      else setError(authErrorMessage(caught));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (needsConfirmation) return <ConfirmEmail email={email.trim()} />;

  const issueMessage = (field: keyof SignUpIssues) => {
    const issue = issues[field];
    return issue ? SIGN_UP_ISSUE_MESSAGES[issue] : undefined;
  };

  return (
    <KeyboardAwareForm>
      <View style={styles.intro}>
        <Highlight variant="heading" accessibilityRole="header">
          ¿Qué vas a hacer?
        </Highlight>
        <AppText variant="body">Elige con cuidado: el rol no se puede cambiar después.</AppText>
      </View>
      <RolePicker selected={role} onSelect={setRole} error={issueMessage('role')} />
      <TextField
        label="Nombre completo"
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
        textContentType="name"
        error={issueMessage('fullName')}
      />
      <TextField
        label="Correo"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={issueMessage('email')}
      />
      <TextField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        placeholder="Mínimo 6 caracteres"
        error={issueMessage('password')}
      />
      {error ? <AppText variant="error">{error}</AppText> : null}
      <AppButton title="Crear cuenta" onPress={signUp} isLoading={isSubmitting} />
    </KeyboardAwareForm>
  );
}

function ConfirmEmail({ email }: { email: string }) {
  return (
    <View style={styles.confirm}>
      <BrandLottie name="emailSent" size={220} />
      <Animated.View entering={FadeInDown.delay(500).duration(320)} style={styles.confirmText}>
        <Highlight variant="heading" style={styles.confirmTitle}>
          Revisa tu correo
        </Highlight>
        <AppText variant="body" style={styles.centered}>
          Enviamos un enlace a {email}. Ábrelo para activar tu cuenta y luego inicia sesión.
        </AppText>
      </Animated.View>
      <AppButton title="Ir a iniciar sesión" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.sm },
  confirm: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: screenPadding,
    gap: spacing.lg,
  },
  confirmText: { gap: spacing.sm, maxWidth: 320 },
  centered: { textAlign: 'center' },
  confirmTitle: { alignSelf: 'center' },
});
