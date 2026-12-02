import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { AppButton } from './app-button';
import { AppText } from './app-text';
import { BrandLottie, type BrandAnimation } from './brand-lottie';
import { Highlight } from './highlight';

export function LoadingState() {
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel="Cargando">
      <BrandLottie name="loadingBricks" size={96} loop />
    </View>
  );
}

type MessageStateProps = {
  title?: string;
  message: string;
  animation?: BrandAnimation;
  actionTitle?: string;
  onAction?: () => void;
};

/** Empty and error states: say what happened and offer the next step. */
export function MessageState({ title, message, animation, actionTitle, onAction }: MessageStateProps) {
  return (
    <View style={styles.container}>
      {animation ? <BrandLottie name={animation} size={180} loop /> : null}
      {title ? (
        <Highlight variant="title" style={styles.title}>
          {title}
        </Highlight>
      ) : null}
      <AppText variant="body" style={[styles.centered, styles.message]}>
        {message}
      </AppText>
      {actionTitle && onAction ? <AppButton title={actionTitle} variant="secondary" compact onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  centered: { textAlign: 'center' },
  title: { alignSelf: 'center' },
  message: { maxWidth: 300 },
});
