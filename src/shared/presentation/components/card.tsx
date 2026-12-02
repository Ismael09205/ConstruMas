import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, offsetShadow, outline, radius } from '../theme';

export type CardTone = 'grey' | 'green' | 'dark' | 'white';

const BACKGROUNDS: Record<CardTone, string> = {
  grey: colors.grey,
  green: colors.green,
  dark: colors.dark,
  white: colors.white,
};

type CardProps = {
  children: ReactNode;
  tone?: CardTone;
  /** Inner layout: padding, gap, direction. */
  style?: StyleProp<ViewStyle>;
  /** Outer placement: width, flex, margins. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Makes the whole card a button that sinks onto its shadow while pressed. */
  onPress?: () => void;
  accessibilityLabel?: string;
};

const SHADOW_DEPTH = 5;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Positivus card: Dark 1 px outline, large corners and a solid Dark shadow 5 px below. */
export function Card({ children, tone = 'grey', style, containerStyle, onPress, accessibilityLabel }: CardProps) {
  const sink = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sink.get() * SHADOW_DEPTH }],
    boxShadow: `0px ${SHADOW_DEPTH * (1 - sink.get())}px 0px 0px ${colors.dark}`,
  }));
  // The shadow lives on the outer view and the clipping on the inner one, so photos
  // follow the rounded corners without clipping the shadow away.
  const body = <View style={[styles.body, { backgroundColor: BACKGROUNDS[tone] }, style]}>{children}</View>;

  if (!onPress) return <View style={[styles.shell, offsetShadow, containerStyle]}>{body}</View>;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={() => sink.set(withTiming(1, { duration: 90 }))}
      onPressOut={() => sink.set(withTiming(0, { duration: 140 }))}
      style={[styles.shell, containerStyle, pressStyle]}>
      {body}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  shell: { borderRadius: radius.card },
  body: { ...outline, flexGrow: 1, borderRadius: radius.card, overflow: 'hidden' },
});
