import type { ConversationId, ListingId, UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';
import { SupabaseRequestError, throwIfError, unwrap } from '@/shared/infrastructure/supabase/unwrap';

import type { ConversationRepository } from '../application/ports';
import type { Conversation } from '../domain/conversation';
import { CONVERSATION_WITH_NAMES, toConversation } from './chat-mappers';

const UNIQUE_VIOLATION = '23505';

export class SupabaseConversationRepository implements ConversationRepository {
  constructor(private readonly client: AppSupabaseClient) {}

  async findByListingAndBuyer(listingId: ListingId, buyerId: UserId): Promise<ConversationId | null> {
    const response = await this.client
      .from('conversations')
      .select('id')
      .eq('listing_id', listingId)
      .eq('buyer_id', buyerId)
      .maybeSingle();
    throwIfError(response);
    return (response.data?.id as ConversationId | undefined) ?? null;
  }

  async create(listingId: ListingId, buyerId: UserId, vendorId: UserId): Promise<ConversationId> {
    const response = await this.client
      .from('conversations')
      .insert({ listing_id: listingId, buyer_id: buyerId, vendor_id: vendorId })
      .select('id')
      .single();
    if (response.error?.code === UNIQUE_VIOLATION) return this.requireExisting(listingId, buyerId);
    return unwrap(response).id as ConversationId;
  }

  async findById(id: ConversationId): Promise<Conversation | null> {
    const response = await this.client.from('conversations').select(CONVERSATION_WITH_NAMES).eq('id', id).maybeSingle();
    throwIfError(response);
    return response.data ? toConversation(response.data) : null;
  }

  async listForUser(userId: UserId): Promise<Conversation[]> {
    const response = await this.client
      .from('conversations')
      .select(CONVERSATION_WITH_NAMES)
      .or(`buyer_id.eq.${userId},vendor_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    return unwrap(response).map(toConversation);
  }

  private async requireExisting(listingId: ListingId, buyerId: UserId): Promise<ConversationId> {
    const existingId = await this.findByListingAndBuyer(listingId, buyerId);
    if (!existingId) throw new SupabaseRequestError('Conversation vanished after conflict', UNIQUE_VIOLATION);
    return existingId;
  }
}
