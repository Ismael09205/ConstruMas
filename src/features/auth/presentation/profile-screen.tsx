import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useServices } from '@/shared/presentation/app-services';
import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { Card } from '@/shared/presentation/components/card';
import { Highlight } from '@/shared/presentation/components/highlight';
import { Monogram } from '@/shared/presentation/components/monogram';
import { colors, screenPadding, spacing } from '@/shared/presentation/theme';

import { ROLE_LABELS, authErrorMessage } from './auth-messages';
import { useSignedInProfile } from './session-provider';

const ROLE_DESCRIPTIONS = {
  vendor: 'Publicas los materiales que te sobraron y respondes a los compradores interesados.',
  customer: 'Exploras sobrantes de obra y escribes a los vendedores para coordinar la compra.',
} as const;

export function ProfileScreen() {
  const { auth } = useServices();
  const profile = useSignedInProfile();
  const insets = useSafeAreaInsets();
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setIsSigningOut(true);
    try {
      await auth.gateway.signOut();
    } catch (caught) {
      setError(authErrorMessage(caught));
      setIsSigningOut(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}>
      <Highlight variant="display" accessibilityRole="header">
        Perfil
      </Highlight>

      <Card tone="green" style={styles.identity}>
        <Monogram name={profile.fullName} size={72} inverted />
        <View style={styles.names}>
          <Highlight tone="white" variant="heading">
            {profile.fullName}
          </Highlight>
          <Highlight tone="dark" variant="label">
            {ROLE_LABELS[profile.role]}
          </Highlight>
        </View>
      </Card>

      <Card tone="grey" style={styles.about}>
        <AppText variant="title">Tu rol en ConstruMas</AppText>
        <View style={styles.rule} />
        <AppText variant="body">{ROLE_DESCRIPTIONS[profile.role]}</AppText>
      </Card>

      {error ? <AppText variant="error">{error}</AppText> : null}
      <AppButton title="Cerrar sesión" icon="logout" variant="danger" onPress={signOut} isLoading={isSigningOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: screenPadding, gap: spacing.lg },
  identity: { padding: spacing.lg, gap: spacing.md },
  names: { gap: spacing.sm },
  about: { padding: spacing.lg, gap: spacing.md },
  rule: { height: 1, backgroundColor: colors.dark },
});
