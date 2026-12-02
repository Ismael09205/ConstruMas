import type { ListingId, UserId } from '@/shared/domain/ids';
import type { TableRow } from '@/shared/infrastructure/supabase/database.types';

import type { Category, Condition, ListingStatus, Unit } from '../domain/catalog';
import type { Listing, ListingDraft } from '../domain/listing';

export const LISTING_WITH_VENDOR = '*, vendor:profiles!listings_vendor_id_fkey(full_name)';

export type ListingRowWithVendor = TableRow<'listings'> & {
  vendor: { full_name: string } | null;
};

// Enum-like columns are guaranteed by CHECK constraints in the database.
export function toListing(row: ListingRowWithVendor, photoUrl: (path: string) => string): Listing {
  return {
    id: row.id as ListingId,
    vendorId: row.vendor_id as UserId,
    vendorName: row.vendor?.full_name ?? '',
    title: row.title,
    description: row.description,
    category: row.category as Category,
    quantity: row.quantity,
    unit: row.unit as Unit,
    condition: row.condition as Condition,
    priceUsd: row.price_usd,
    location: row.location,
    photos: row.photo_paths.map((path) => ({ path, url: photoUrl(path) })),
    status: row.status as ListingStatus,
    createdAt: new Date(row.created_at),
  };
}

export function toListingColumns(draft: ListingDraft, photoPaths: string[]) {
  return {
    title: draft.title,
    description: draft.description,
    category: draft.category,
    quantity: draft.quantity,
    unit: draft.unit,
    condition: draft.condition,
    price_usd: draft.priceUsd,
    location: draft.location,
    photo_paths: photoPaths,
  };
}
