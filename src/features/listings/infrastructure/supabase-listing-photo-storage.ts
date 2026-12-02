import { File } from 'expo-file-system';

import type { UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';
import { throwIfError } from '@/shared/infrastructure/supabase/unwrap';

import type { ListingPhotoStorage } from '../application/ports';

export const LISTING_PHOTOS_BUCKET = 'listing-photos';

export function listingPhotoUrl(client: AppSupabaseClient, path: string): string {
  return client.storage.from(LISTING_PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Photos are stored under `<vendorId>/` because the storage RLS policy only
 * lets a vendor write inside a folder named after their own user id.
 */
export class SupabaseListingPhotoStorage implements ListingPhotoStorage {
  constructor(private readonly client: AppSupabaseClient) {}

  async upload(vendorId: UserId, localUri: string): Promise<string> {
    const path = `${vendorId}/${uniqueFileName()}`;
    // supabase-js documents that Blob/FormData do not work in React Native; ArrayBuffer does.
    const bytes = await new File(localUri).arrayBuffer();
    const response = await this.client.storage
      .from(LISTING_PHOTOS_BUCKET)
      .upload(path, bytes, { contentType: 'image/jpeg' });
    throwIfError(response);
    return path;
  }

  async remove(paths: string[]): Promise<void> {
    if (paths.length === 0) return;
    throwIfError(await this.client.storage.from(LISTING_PHOTOS_BUCKET).remove(paths));
  }
}

function uniqueFileName(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.jpg`;
}
