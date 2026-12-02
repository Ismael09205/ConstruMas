import type { Message } from '../domain/conversation';

/**
 * A sent message reaches the list twice: from the insert response and from
 * the realtime echo. Keeping one copy per id makes both paths safe.
 */
export function addMessage(messages: Message[], incoming: Message): Message[] {
  if (messages.some((message) => message.id === incoming.id)) return messages;
  return [...messages, incoming].sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
}
