import type { Profile } from '@/features/auth/domain/profile';
import type { ListingStatus } from '@/features/listings/domain/catalog';
import type { ConversationId, ListingId, UserId } from '@/shared/domain/ids';

import { assertCanStartConversation } from '../domain/conversation';
import type { ConversationRepository } from './ports';

export type StartConversationInput = {
  buyer: Profile;
  listing: { id: ListingId; vendorId: UserId; status: ListingStatus };
};

export class StartConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute({ buyer, listing }: StartConversationInput): Promise<ConversationId> {
    assertCanStartConversation(listing, buyer);
    const existingId = await this.conversations.findByListingAndBuyer(listing.id, buyer.id);
    if (existingId) return existingId;
    return this.conversations.create(listing.id, buyer.id, listing.vendorId);
  }
}
