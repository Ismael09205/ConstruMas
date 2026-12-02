import type { Profile } from '@/features/auth/domain/profile';
import type { ListingId } from '@/shared/domain/ids';

import { assertOwner, assertValidListing, normalizeDraft, type ListingDraft } from '../domain/listing';
import type { ListingPhotoStorage, ListingRepository, PhotoInput } from './ports';
import { saveWithUploadedPhotos } from './upload-photos';

export type EditListingInput = {
  editor: Profile;
  listingId: ListingId;
  draft: ListingDraft;
  photos: PhotoInput[];
};

export class EditListing {
  constructor(
    private readonly listings: ListingRepository,
    private readonly photos: ListingPhotoStorage,
  ) {}

  async execute({ editor, listingId, draft, photos }: EditListingInput): Promise<void> {
    const listing = await this.listings.findById(listingId);
    assertOwner(listing, editor);
    const cleanDraft = normalizeDraft(draft);
    assertValidListing(cleanDraft, photos.length);

    const keptPaths = photos.flatMap((photo) => (photo.kind === 'stored' ? [photo.path] : []));
    const newUris = photos.flatMap((photo) => (photo.kind === 'local' ? [photo.uri] : []));

    await saveWithUploadedPhotos(this.photos, editor.id, newUris, (uploadedPaths) =>
      this.listings.update(listingId, cleanDraft, [...keptPaths, ...uploadedPaths]),
    );

    const droppedPaths = listing.photos.map((photo) => photo.path).filter((path) => !keptPaths.includes(path));
    if (droppedPaths.length > 0) await this.photos.remove(droppedPaths);
  }
}
