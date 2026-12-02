import { Stack } from 'expo-router';
import { HeaderHeightContext } from 'expo-router/react-navigation';
import type LottieView from 'lottie-react-native';
import { use, useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import type { ConversationId } from '@/shared/domain/ids';
import { useServices } from '@/shared/presentation/app-services';
import { AppText } from '@/shared/presentation/components/app-text';
import { BrandLottie } from '@/shared/presentation/components/brand-lottie';
import { MessageState } from '@/shared/presentation/components/centered-state';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { colors, fonts, radius, screenPadding, spacing } from '@/shared/presentation/theme';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { counterpartName, MESSAGE_MAX_LENGTH, type Message } from '../domain/conversation';
import { chatErrorMessage } from './chat-messages';
import { useChatMessages } from './use-chat-messages';

const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

export function ChatScreen({ conversationId }: { conversationId: ConversationId }) {
  const { chat } = useServices();
  const profile = useSignedInProfile();
  const headerHeight = use(HeaderHeightContext) ?? 0;
  const [openedAt] = useState(() => Date.now());

  const loadConversation = useCallback(() => chat.conversations.findById(conversationId), [chat, conversationId]);
  const { data: conversation } = useAsyncData(loadConversation);
  const { messages, hasError, showSentMessage } = useChatMessages(conversationId);
  const newestFirst = [...messages].reverse();

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={headerHeight}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <AppText variant="title" numberOfLines={1}>
                {conversation ? counterpartName(conversation, profile.id) : 'Chat'}
              </AppText>
              {conversation ? (
                <AppText variant="caption" numberOfLines={1}>
                  {conversation.listingTitle}
                </AppText>
              ) : null}
            </View>
          ),
        }}
      />
      {hasError ? (
        <MessageState message={GENERIC_ERROR_MESSAGE} />
      ) : messages.length === 0 ? (
        <MessageState
          animation="chatEmpty"
          title="Empieza la conversación"
          message="Pregunta si el material sigue disponible y cuándo se puede recoger."
        />
      ) : (
        <FlatList
          inverted
          data={newestFirst}
          keyExtractor={(message) => message.id}
          contentContainerStyle={styles.messages}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <MessageBubble
              message={item}
              isOwn={item.senderId === profile.id}
              isLive={item.sentAt.getTime() >= openedAt}
              continuesGroup={newestFirst[index + 1]?.senderId === item.senderId}
            />
          )}
        />
      )}
      <Composer conversationId={conversationId} onSent={showSentMessage} />
    </KeyboardAvoidingView>
  );
}

type MessageBubbleProps = { message: Message; isOwn: boolean; isLive: boolean; continuesGroup: boolean };

function MessageBubble({ message, isOwn, isLive, continuesGroup }: MessageBubbleProps) {
  return (
    <Animated.View
      entering={isLive ? FadeInDown.springify().damping(16) : undefined}
      style={[
        styles.bubble,
        isOwn ? styles.ownBubble : styles.otherBubble,
        continuesGroup ? styles.grouped : styles.separated,
      ]}>
      <AppText variant="body" style={{ color: isOwn ? colors.white : colors.dark }}>
        {message.body}
      </AppText>
      <AppText variant="caption" style={[styles.time, { color: isOwn ? colors.green : colors.darkMuted }]}>
        {message.sentAt.toLocaleTimeString([], TIME_FORMAT)}
      </AppText>
    </Animated.View>
  );
}

function Composer({ conversationId, onSent }: { conversationId: ConversationId; onSent: (message: Message) => void }) {
  const { chat } = useServices();
  const profile = useSignedInProfile();
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  const planeRef = useRef<LottieView>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const canSend = draft.trim().length > 0 && !isSending;

  async function send() {
    if (!canSend) return;
    setIsSending(true);
    setError(null);
    try {
      const message = await chat.send.execute({ conversationId, senderId: profile.id, body: draft });
      planeRef.current?.play();
      onSent(message);
      setDraft('');
    } catch (caught) {
      setError(chatErrorMessage(caught));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <View style={[styles.composer, { paddingBottom: (isKeyboardVisible ? 0 : insets.bottom) + spacing.sm }]}>
      {error ? <AppText variant="error">{error}</AppText> : null}
      <View style={styles.composerRow}>
        <TextInput
          accessibilityLabel="Mensaje"
          placeholder="Escribe un mensaje"
          placeholderTextColor={colors.darkMuted}
          cursorColor={colors.dark}
          selectionColor={colors.dark}
          value={draft}
          onChangeText={setDraft}
          maxLength={MESSAGE_MAX_LENGTH}
          multiline
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          accessibilityState={{ disabled: !canSend, busy: isSending }}
          disabled={!canSend}
          onPress={send}
          style={({ pressed }) => [styles.send, !canSend && styles.sendDisabled, pressed && styles.sendPressed]}>
          <BrandLottie ref={planeRef} name="chatSend" size={40} autoPlay={false} />
        </Pressable>
      </View>
    </View>
  );
}

function useKeyboardVisible(): boolean {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setIsVisible(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setIsVisible(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return isVisible;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  headerTitle: { alignItems: 'center', maxWidth: 240 },
  messages: { paddingHorizontal: screenPadding, paddingVertical: spacing.md },
  // Own messages read as Positivus Dark blocks; the other side as Grey cards with the Dark outline.
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.control + 4, gap: 2, borderWidth: 1, borderColor: colors.dark },
  ownBubble: { alignSelf: 'flex-end', backgroundColor: colors.dark, borderBottomRightRadius: 4 },
  otherBubble: { alignSelf: 'flex-start', backgroundColor: colors.grey, borderBottomLeftRadius: 4 },
  grouped: { marginTop: 4 },
  separated: { marginTop: spacing.md },
  time: { alignSelf: 'flex-end', fontSize: 11 },
  composer: {
    borderTopWidth: 1,
    borderTopColor: colors.dark,
    backgroundColor: colors.white,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm + 2,
    gap: spacing.xs,
  },
  composerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderRadius: radius.control,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.dark,
    paddingHorizontal: spacing.md,
    paddingTop: 13,
    paddingBottom: 13,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.dark,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: radius.control,
    backgroundColor: colors.green,
    borderWidth: 1,
    borderColor: colors.dark,
    boxShadow: `0px 3px 0px 0px ${colors.dark}`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
  sendPressed: { transform: [{ translateY: 3 }], boxShadow: 'none' },
});
