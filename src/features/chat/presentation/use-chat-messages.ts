import { useEffect, useState } from 'react';

import type { ConversationId } from '@/shared/domain/ids';
import { useServices } from '@/shared/presentation/app-services';

import type { Message } from '../domain/conversation';
import { addMessage } from './message-list';

/**
 * Subscribes first and loads history second, so no message sent in between
 * is missed; addMessage drops the duplicates this overlap can produce.
 */
export function useChatMessages(conversationId: ConversationId) {
  const { chat } = useServices();
  const [messages, setMessages] = useState<Message[]>([]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isActive = true;
    const unsubscribe = chat.messages.subscribe(conversationId, (message) =>
      setMessages((current) => addMessage(current, message)),
    );
    chat.messages
      .listByConversation(conversationId)
      .then((history) => {
        if (isActive) setMessages((current) => history.reduce(addMessage, current));
      })
      .catch(() => {
        if (isActive) setHasError(true);
      });
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [chat, conversationId]);

  const showSentMessage = (message: Message) => setMessages((current) => addMessage(current, message));

  return { messages, hasError, showSentMessage };
}
