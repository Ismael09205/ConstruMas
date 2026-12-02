import LottieView from 'lottie-react-native';
import { useEffect, type Ref } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// Authored in scripts/lottie/generate.mjs with the Positivus palette.
const ANIMATIONS = {
  loginSuccess: require('@/assets/lottie/login-success.json'),
  loginError: require('@/assets/lottie/login-error.json'),
  fieldWarning: require('@/assets/lottie/field-warning.json'),
  emailSent: require('@/assets/lottie/email-sent.json'),
  chatSend: require('@/assets/lottie/chat-send.json'),
  chatEmpty: require('@/assets/lottie/chat-empty.json'),
  loadingBricks: require('@/assets/lottie/loading-bricks.json'),
  emptySearch: require('@/assets/lottie/empty-search.json'),
};

export type BrandAnimation = keyof typeof ANIMATIONS;

const REDUCED_MOTION_HOLD_MS = 600;

type BrandLottieProps = {
  name: BrandAnimation;
  size: number;
  autoPlay?: boolean;
  loop?: boolean;
  onFinish?: () => void;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<LottieView>;
};

/** With "reduce motion" on, shows the final frame and still reports the end. */
export function BrandLottie({ name, size, autoPlay = true, loop = false, onFinish, style, ref }: BrandLottieProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!reduceMotion || !autoPlay || !onFinish) return;
    const timer = setTimeout(onFinish, REDUCED_MOTION_HOLD_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, autoPlay, onFinish]);

  return (
    <LottieView
      ref={ref}
      source={ANIMATIONS[name]}
      autoPlay={autoPlay && !reduceMotion}
      progress={reduceMotion ? 1 : undefined}
      loop={loop && !reduceMotion}
      onAnimationFinish={(isCancelled) => {
        if (!isCancelled) onFinish?.();
      }}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}
