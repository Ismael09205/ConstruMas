import type { ConversationId, UserId } from '@/shared/domain/ids';

import { normalizeMessageBody, type Message } from '../domain/conversation';
import type { MessageRepository } from './ports';

export type SendMessageInput = {
  conversationId: ConversationId;
  senderId: UserId;
  body: string;
};

export class SendMessage {
  constructor(private readonly messages: MessageRepository) {}

  async execute({ conversationId, senderId, body }: SendMessageInput): Promise<Message> {
    const cleanBody = normalizeMessageBody(body);
    return this.messages.send(conversationId, senderId, cleanBody);
  }
}
