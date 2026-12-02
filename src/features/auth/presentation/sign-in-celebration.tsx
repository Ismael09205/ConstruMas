import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';

import { BrandLottie } from '@/shared/presentation/components/brand-lottie';
import { Highlight } from '@/shared/presentation/components/highlight';
import { colors, spacing } from '@/shared/presentation/theme';

import { useSession } from './session-provider';

const HOLD_AFTER_ANIMATION_MS = 350;

/**
 * Plays over the app only when the user goes from signed out to signed in in
 * this session (sign-in or sign-up), never when an existing session is restored.
 * The tabs load underneath while it runs.
 */
export function SignInCelebration() {
  const session = useSession();
  const previousStatus = useRef(session.status);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (previousStatus.current === 'signed_out' && session.status === 'signed_in') setIsVisible(true);
    previousStatus.current = session.status;
  }, [session.status]);

  if (!isVisible || session.status !== 'signed_in') return null;

  const firstName = session.profile.fullName.split(' ')[0];
  return (
    <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(260)} style={styles.overlay} accessibilityLiveRegion="polite">
      <BrandLottie name="loginSuccess" size={220} onFinish={() => setTimeout(() => setIsVisible(false), HOLD_AFTER_ANIMATION_MS)} />
      <Animated.View entering={FadeInDown.delay(380).duration(320)}>
        <Highlight variant="heading">Hola, {firstName}</Highlight>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
