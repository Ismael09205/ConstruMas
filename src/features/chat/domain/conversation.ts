import type { Profile } from '@/features/auth/domain/profile';
import type { ListingStatus } from '@/features/listings/domain/catalog';
import type { ConversationId, ListingId, MessageId, UserId } from '@/shared/domain/ids';

export const MESSAGE_MAX_LENGTH = 2000;

export type Conversation = {
  id: ConversationId;
  listingId: ListingId;
  listingTitle: string;
  buyerId: UserId;
  buyerName: string;
  vendorId: UserId;
  vendorName: string;
};

export type Message = {
  id: MessageId;
  conversationId: ConversationId;
  senderId: UserId;
  body: string;
  sentAt: Date;
};

export type ChatRule = 'only_customers' | 'listing_unavailable' | 'empty_message' | 'message_too_long';

export class ChatRuleError extends Error {
  constructor(readonly rule: ChatRule) {
    super(rule);
    this.name = 'ChatRuleError';
  }
}

export function canStartConversation(listing: { status: ListingStatus }, buyer: Profile): boolean {
  return conversationBlocker(listing, buyer) === null;
}

export function assertCanStartConversation(listing: { status: ListingStatus }, buyer: Profile): void {
  const blocker = conversationBlocker(listing, buyer);
  if (blocker) throw new ChatRuleError(blocker);
}

function conversationBlocker(listing: { status: ListingStatus }, buyer: Profile): ChatRule | null {
  if (buyer.role !== 'customer') return 'only_customers';
  if (listing.status !== 'active') return 'listing_unavailable';
  return null;
}

export function normalizeMessageBody(body: string): string {
  const trimmed = body.trim();
  if (trimmed.length === 0) throw new ChatRuleError('empty_message');
  if (trimmed.length > MESSAGE_MAX_LENGTH) throw new ChatRuleError('message_too_long');
  return trimmed;
}

export function counterpartName(conversation: Conversation, viewerId: UserId): string {
  return viewerId === conversation.buyerId ? conversation.vendorName : conversation.buyerName;
}
