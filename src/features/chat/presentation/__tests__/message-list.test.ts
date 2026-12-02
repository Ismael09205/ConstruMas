import type { ConversationId, MessageId, UserId } from '@/shared/domain/ids';

import type { Message } from '../../domain/conversation';
import { addMessage } from '../message-list';

function message(id: string, minute: number): Message {
  return {
    id: id as MessageId,
    conversationId: 'c-1' as ConversationId,
    senderId: 'u-1' as UserId,
    body: id,
    sentAt: new Date(Date.UTC(2026, 11, 1, 10, minute)),
  };
}

describe('addMessage', () => {
  it('when a new message arrives, appends it in chronological order', () => {
    expect(addMessage([message('a', 1), message('c', 3)], message('b', 2)).map((m) => m.id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('when realtime echoes a message that was already added after sending, keeps one copy', () => {
    const list = [message('a', 1)];

    expect(addMessage(list, message('a', 1))).toBe(list);
  });
});
