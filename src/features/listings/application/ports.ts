import type { ListingId, UserId } from '@/shared/domain/ids';

import type { Category, ListingStatus } from '../domain/catalog';
import type { Listing, ListingDraft } from '../domain/listing';

export type ListingFilter = {
  search: string;
  category: Category | null;
};

export interface ListingRepository {
  browseActive(filter: ListingFilter): Promise<Listing[]>;
  findById(id: ListingId): Promise<Listing | null>;
  findByVendor(vendorId: UserId): Promise<Listing[]>;
  create(vendorId: UserId, draft: ListingDraft, photoPaths: string[]): Promise<ListingId>;
  update(id: ListingId, draft: ListingDraft, photoPaths: string[]): Promise<void>;
  changeStatus(id: ListingId, status: ListingStatus): Promise<void>;
  delete(id: ListingId): Promise<void>;
}

export interface ListingPhotoStorage {
  /** Uploads a local image and returns its storage path. */
  upload(vendorId: UserId, localUri: string): Promise<string>;
  remove(paths: string[]): Promise<void>;
}

export type PhotoInput = { kind: 'stored'; path: string } | { kind: 'local'; uri: string };
