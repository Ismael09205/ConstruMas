import type { ConversationId, ListingId, MessageId, UserId } from '@/shared/domain/ids';
import type { TableRow } from '@/shared/infrastructure/supabase/database.types';

import type { Conversation, Message } from '../domain/conversation';

// Kept as one literal so supabase-js can infer the joined row type from it.
export const CONVERSATION_WITH_NAMES =
  'id, listing_id, buyer_id, vendor_id, listing:listings(title), buyer:profiles!conversations_buyer_id_fkey(full_name), vendor:profiles!conversations_vendor_id_fkey(full_name)';

export type ConversationRowWithNames = Pick<TableRow<'conversations'>, 'id' | 'listing_id' | 'buyer_id' | 'vendor_id'> & {
  listing: { title: string } | null;
  buyer: { full_name: string } | null;
  vendor: { full_name: string } | null;
};

export function toConversation(row: ConversationRowWithNames): Conversation {
  return {
    id: row.id as ConversationId,
    listingId: row.listing_id as ListingId,
    listingTitle: row.listing?.title ?? '',
    buyerId: row.buyer_id as UserId,
    buyerName: row.buyer?.full_name ?? '',
    vendorId: row.vendor_id as UserId,
    vendorName: row.vendor?.full_name ?? '',
  };
}

export function toMessage(row: TableRow<'messages'>): Message {
  return {
    id: row.id as MessageId,
    conversationId: row.conversation_id as ConversationId,
    senderId: row.sender_id as UserId,
    body: row.body,
    sentAt: new Date(row.created_at),
  };
}
