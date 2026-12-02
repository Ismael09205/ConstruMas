import type { Profile } from '@/features/auth/domain/profile';
import type { ListingId } from '@/shared/domain/ids';

import { assertOwner } from '../domain/listing';
import type { ListingPhotoStorage, ListingRepository } from './ports';

export type DeleteListingInput = {
  actor: Profile;
  listingId: ListingId;
};

export class DeleteListing {
  constructor(
    private readonly listings: ListingRepository,
    private readonly photos: ListingPhotoStorage,
  ) {}

  async execute({ actor, listingId }: DeleteListingInput): Promise<void> {
    const listing = await this.listings.findById(listingId);
    assertOwner(listing, actor);
    await this.listings.delete(listingId);
    await this.photos.remove(listing.photos.map((photo) => photo.path));
  }
}
