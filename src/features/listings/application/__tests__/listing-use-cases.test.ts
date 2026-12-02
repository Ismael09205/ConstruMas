import type { Profile } from '@/features/auth/domain/profile';
import type { ListingId, UserId } from '@/shared/domain/ids';

import { InvalidListingError, ListingRuleError, type Listing, type ListingDraft } from '../../domain/listing';
import { DeleteListing } from '../delete-listing';
import { EditListing } from '../edit-listing';
import type { ListingPhotoStorage, ListingRepository } from '../ports';
import { PublishListing } from '../publish-listing';

const vendor: Profile = { id: 'vendor-1' as UserId, fullName: 'Valeria', role: 'vendor' };
const otherVendor: Profile = { id: 'vendor-2' as UserId, fullName: 'Pedro', role: 'vendor' };
const customer: Profile = { id: 'buyer-1' as UserId, fullName: 'Carlos', role: 'customer' };

const draft: ListingDraft = {
  title: '  Rollo de cable 2.5mm  ',
  description: 'Quedan 60 metros',
  category: 'electrical',
  quantity: 60,
  unit: 'm',
  condition: 'new_opened',
  priceUsd: 25,
  location: ' Surco ',
};

const storedListing: Listing = {
  ...draft,
  id: 'listing-1' as ListingId,
  vendorId: vendor.id,
  vendorName: vendor.fullName,
  photos: [
    { path: 'vendor-1/a.jpg', url: 'https://cdn/a.jpg' },
    { path: 'vendor-1/b.jpg', url: 'https://cdn/b.jpg' },
  ],
  status: 'active',
  createdAt: new Date('2026-12-01T10:00:00Z'),
};

function createFakes() {
  let uploadCount = 0;
  const repository: jest.Mocked<ListingRepository> = {
    browseActive: jest.fn(),
    findById: jest.fn().mockResolvedValue(storedListing),
    findByVendor: jest.fn(),
    create: jest.fn().mockResolvedValue('listing-new' as ListingId),
    update: jest.fn().mockResolvedValue(undefined),
    changeStatus: jest.fn(),
    delete: jest.fn().mockResolvedValue(undefined),
  };
  const photos: jest.Mocked<ListingPhotoStorage> = {
    upload: jest.fn(async (vendorId: UserId, _localUri: string) => `${vendorId}/uploaded-${++uploadCount}.jpg`),
    remove: jest.fn().mockResolvedValue(undefined),
  };
  return { repository, photos };
}

describe('PublishListing', () => {
  it('when a vendor publishes a valid draft with 1 photo, uploads it and saves the trimmed listing', async () => {
    const { repository, photos } = createFakes();

    const id = await new PublishListing(repository, photos).execute({
      vendor,
      draft,
      photoUris: ['file:///photo.jpg'],
    });

    expect(id).toBe('listing-new');
    expect(photos.upload).toHaveBeenCalledWith(vendor.id, 'file:///photo.jpg');
    expect(repository.create).toHaveBeenCalledWith(
      vendor.id,
      { ...draft, title: 'Rollo de cable 2.5mm', location: 'Surco' },
      ['vendor-1/uploaded-1.jpg'],
    );
  });

  it('when a customer tries to publish, rejects with only_vendors and uploads nothing', async () => {
    const { repository, photos } = createFakes();

    const publishing = new PublishListing(repository, photos).execute({
      vendor: customer,
      draft,
      photoUris: ['file:///photo.jpg'],
    });

    await expect(publishing).rejects.toEqual(new ListingRuleError('only_vendors'));
    expect(photos.upload).not.toHaveBeenCalled();
  });

  it('when the draft has no photos and a 1-char title, reports both issues without saving', async () => {
    const { repository, photos } = createFakes();

    const publishing = new PublishListing(repository, photos).execute({
      vendor,
      draft: { ...draft, title: 'a' },
      photoUris: [],
    });

    await expect(publishing).rejects.toEqual(new InvalidListingError({ title: 'too_short' }, 'photos_required'));
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('when saving fails after uploading, removes the uploaded photos', async () => {
    const { repository, photos } = createFakes();
    repository.create.mockRejectedValue(new Error('network down'));

    const publishing = new PublishListing(repository, photos).execute({
      vendor,
      draft,
      photoUris: ['file:///1.jpg', 'file:///2.jpg'],
    });

    await expect(publishing).rejects.toThrow('network down');
    expect(photos.remove).toHaveBeenCalledWith(['vendor-1/uploaded-1.jpg', 'vendor-1/uploaded-2.jpg']);
  });
});

describe('EditListing', () => {
  it('when the owner keeps photo a, drops photo b and adds a new one, saves both and deletes b', async () => {
    const { repository, photos } = createFakes();

    await new EditListing(repository, photos).execute({
      editor: vendor,
      listingId: storedListing.id,
      draft,
      photos: [
        { kind: 'stored', path: 'vendor-1/a.jpg' },
        { kind: 'local', uri: 'file:///new.jpg' },
      ],
    });

    expect(repository.update).toHaveBeenCalledWith(storedListing.id, expect.objectContaining({ title: 'Rollo de cable 2.5mm' }), [
      'vendor-1/a.jpg',
      'vendor-1/uploaded-1.jpg',
    ]);
    expect(photos.remove).toHaveBeenCalledWith(['vendor-1/b.jpg']);
  });

  it('when another vendor edits the listing, rejects with not_owner', async () => {
    const { repository, photos } = createFakes();

    const editing = new EditListing(repository, photos).execute({
      editor: otherVendor,
      listingId: storedListing.id,
      draft,
      photos: [{ kind: 'stored', path: 'vendor-1/a.jpg' }],
    });

    await expect(editing).rejects.toEqual(new ListingRuleError('not_owner'));
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('when the listing does not exist, rejects with not_found', async () => {
    const { repository, photos } = createFakes();
    repository.findById.mockResolvedValue(null);

    const editing = new EditListing(repository, photos).execute({
      editor: vendor,
      listingId: 'missing' as ListingId,
      draft,
      photos: [],
    });

    await expect(editing).rejects.toEqual(new ListingRuleError('not_found'));
  });

  it('when the edit would leave 3 photos, reports too_many_photos', async () => {
    const { repository, photos } = createFakes();

    const editing = new EditListing(repository, photos).execute({
      editor: vendor,
      listingId: storedListing.id,
      draft,
      photos: [
        { kind: 'stored', path: 'vendor-1/a.jpg' },
        { kind: 'stored', path: 'vendor-1/b.jpg' },
        { kind: 'local', uri: 'file:///new.jpg' },
      ],
    });

    await expect(editing).rejects.toEqual(new InvalidListingError({}, 'too_many_photos'));
    expect(photos.upload).not.toHaveBeenCalled();
  });
});

describe('DeleteListing', () => {
  it('when the owner deletes a listing, deletes the row and then its 2 photos', async () => {
    const { repository, photos } = createFakes();

    await new DeleteListing(repository, photos).execute({ actor: vendor, listingId: storedListing.id });

    expect(repository.delete).toHaveBeenCalledWith(storedListing.id);
    expect(photos.remove).toHaveBeenCalledWith(['vendor-1/a.jpg', 'vendor-1/b.jpg']);
  });

  it('when another vendor deletes the listing, rejects with not_owner', async () => {
    const { repository, photos } = createFakes();

    const deleting = new DeleteListing(repository, photos).execute({ actor: otherVendor, listingId: storedListing.id });

    await expect(deleting).rejects.toEqual(new ListingRuleError('not_owner'));
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
