import type { ListingId, UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';
import { throwIfError, unwrap } from '@/shared/infrastructure/supabase/unwrap';

import type { ListingFilter, ListingRepository } from '../application/ports';
import type { ListingStatus } from '../domain/catalog';
import type { Listing, ListingDraft } from '../domain/listing';
import { LISTING_WITH_VENDOR, toListing, toListingColumns, type ListingRowWithVendor } from './listing-mapper';

/** Turns a stored photo path into a URL the app can display. */
export type PhotoUrlResolver = (path: string) => string;

export class SupabaseListingRepository implements ListingRepository {
  constructor(
    private readonly client: AppSupabaseClient,
    private readonly photoUrl: PhotoUrlResolver,
  ) {}

  async browseActive({ search, category }: ListingFilter): Promise<Listing[]> {
    let query = this.client
      .from('listings')
      .select(LISTING_WITH_VENDOR)
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    const term = search.trim();
    if (term) query = query.ilike('title', `%${escapeLikePattern(term)}%`);
    if (category) query = query.eq('category', category);
    return this.toListings(unwrap(await query));
  }

  async findById(id: ListingId): Promise<Listing | null> {
    const response = await this.client.from('listings').select(LISTING_WITH_VENDOR).eq('id', id).maybeSingle();
    throwIfError(response);
    return response.data ? this.toListing(response.data) : null;
  }

  async findByVendor(vendorId: UserId): Promise<Listing[]> {
    const response = await this.client
      .from('listings')
      .select(LISTING_WITH_VENDOR)
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });
    return this.toListings(unwrap(response));
  }

  async create(vendorId: UserId, draft: ListingDraft, photoPaths: string[]): Promise<ListingId> {
    const response = await this.client
      .from('listings')
      .insert({ ...toListingColumns(draft, photoPaths), vendor_id: vendorId })
      .select('id')
      .single();
    return unwrap(response).id as ListingId;
  }

  async update(id: ListingId, draft: ListingDraft, photoPaths: string[]): Promise<void> {
    throwIfError(await this.client.from('listings').update(toListingColumns(draft, photoPaths)).eq('id', id));
  }

  async changeStatus(id: ListingId, status: ListingStatus): Promise<void> {
    throwIfError(await this.client.from('listings').update({ status }).eq('id', id));
  }

  async delete(id: ListingId): Promise<void> {
    throwIfError(await this.client.from('listings').delete().eq('id', id));
  }

  private toListings(rows: ListingRowWithVendor[]): Listing[] {
    return rows.map((row) => this.toListing(row));
  }

  private toListing(row: ListingRowWithVendor): Listing {
    return toListing(row, this.photoUrl);
  }
}

function escapeLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}
