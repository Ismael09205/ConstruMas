import { isVendor, type Profile } from '@/features/auth/domain/profile';
import type { ListingId } from '@/shared/domain/ids';

import { ListingRuleError, assertValidListing, normalizeDraft, type ListingDraft } from '../domain/listing';
import type { ListingPhotoStorage, ListingRepository } from './ports';
import { saveWithUploadedPhotos } from './upload-photos';

export type PublishListingInput = {
  vendor: Profile;
  draft: ListingDraft;
  photoUris: string[];
};

export class PublishListing {
  constructor(
    private readonly listings: ListingRepository,
    private readonly photos: ListingPhotoStorage,
  ) {}

  async execute({ vendor, draft, photoUris }: PublishListingInput): Promise<ListingId> {
    if (!isVendor(vendor)) throw new ListingRuleError('only_vendors');
    const cleanDraft = normalizeDraft(draft);
    assertValidListing(cleanDraft, photoUris.length);

    return saveWithUploadedPhotos(this.photos, vendor.id, photoUris, (paths) =>
      this.listings.create(vendor.id, cleanDraft, paths),
    );
  }
}
