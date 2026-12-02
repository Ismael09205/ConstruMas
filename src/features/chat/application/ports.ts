import type { ConversationId, ListingId, Unsubscribe, UserId } from '@/shared/domain/ids';

import type { Conversation, Message } from '../domain/conversation';

export interface ConversationRepository {
  findByListingAndBuyer(listingId: ListingId, buyerId: UserId): Promise<ConversationId | null>;
  /** Creates the conversation, or returns the existing one if it was created concurrently. */
  create(listingId: ListingId, buyerId: UserId, vendorId: UserId): Promise<ConversationId>;
  findById(id: ConversationId): Promise<Conversation | null>;
  listForUser(userId: UserId): Promise<Conversation[]>;
}

export interface MessageRepository {
  listByConversation(conversationId: ConversationId): Promise<Message[]>;
  send(conversationId: ConversationId, senderId: UserId, body: string): Promise<Message>;
  /** Notifies every new message in the conversation, including the user's own. */
  subscribe(conversationId: ConversationId, onMessage: (message: Message) => void): Unsubscribe;
}
