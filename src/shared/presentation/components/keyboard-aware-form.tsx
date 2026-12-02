import { HeaderHeightContext } from 'expo-router/react-navigation';
import { createContext, use, useCallback, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, screenPadding, spacing } from '../theme';

type FieldRef = RefObject<View | null>;
const FormFocusContext = createContext<((field: FieldRef) => void) | null>(null);

// Space kept between the focused field and the visible edges while typing.
const FIELD_MARGIN = 24;
// The scroll view's new height arrives one layout pass after the keyboard event.
const LAYOUT_SETTLE_MS = 60;

type KeyboardAwareFormProps = {
  children: ReactNode;
  /** Pinned under the scroll area and lifted together with the keyboard (e.g. a submit bar). */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Scroll container for forms. KeyboardAvoidingView uses "padding" on both
 * platforms because Android edge-to-edge (SDK 54+) no longer resizes the
 * window; on top of that the focused field is scrolled into view only when
 * the keyboard would otherwise hide it.
 */
export function KeyboardAwareForm({ children, footer, contentStyle }: KeyboardAwareFormProps) {
  const headerHeight = use(HeaderHeightContext) ?? 0;
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const focusedField = useRef<FieldRef | null>(null);
  const scrollOffset = useRef(0);
  const viewportHeight = useRef(0);
  const isKeyboardVisible = useRef(false);

  const revealFocusedField = useCallback(() => {
    setTimeout(() => {
      const field = focusedField.current?.current;
      const content = contentRef.current;
      if (!field || !content) return;
      field.measureLayout(content, (_x, y, _width, height) => {
        const visibleTop = scrollOffset.current;
        const visibleBottom = visibleTop + viewportHeight.current;
        const isHidden = y < visibleTop + FIELD_MARGIN || y + height > visibleBottom - FIELD_MARGIN;
        if (!isHidden) return;
        const target = y + height - viewportHeight.current + FIELD_MARGIN * 2;
        scrollRef.current?.scrollTo({ y: Math.max(0, Math.min(target, y - FIELD_MARGIN)), animated: true });
      });
    }, LAYOUT_SETTLE_MS);
  }, []);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => {
      isKeyboardVisible.current = true;
      revealFocusedField();
    });
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      isKeyboardVisible.current = false;
    });
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, [revealFocusedField]);

  const onFieldFocus = useCallback(
    (field: FieldRef) => {
      focusedField.current = field;
      if (isKeyboardVisible.current) revealFocusedField();
    },
    [revealFocusedField],
  );

  return (
    <FormFocusContext value={onFieldFocus}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={headerHeight}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          scrollEventThrottle={16}
          onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
            scrollOffset.current = event.nativeEvent.contentOffset.y;
          }}
          onLayout={(event: LayoutChangeEvent) => {
            viewportHeight.current = event.nativeEvent.layout.height;
          }}>
          <View ref={contentRef} style={[styles.content, contentStyle]}>
            {children}
          </View>
        </ScrollView>
        {footer}
      </KeyboardAvoidingView>
    </FormFocusContext>
  );
}

/** Lets a field tell the nearest KeyboardAwareForm that it received focus. */
export function useFormFieldFocus(): (field: FieldRef) => void {
  return use(FormFocusContext) ?? noop;
}

function noop() {}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.white },
  content: { padding: screenPadding, gap: spacing.lg, paddingBottom: spacing.xxl },
});
