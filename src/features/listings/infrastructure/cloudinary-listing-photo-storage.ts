import type { UserId } from '@/shared/domain/ids';
import type { CloudinaryConfig } from '@/shared/infrastructure/cloudinary/config';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';

import type { ListingPhotoStorage } from '../application/ports';

/** Stored paths carry this prefix so Cloudinary photos and older Supabase ones can coexist. */
export const CLOUDINARY_PATH_PREFIX = 'cloudinary:';

export function isCloudinaryPath(path: string): boolean {
  return path.startsWith(CLOUDINARY_PATH_PREFIX);
}

export function cloudinaryPhotoUrl(cloudName: string, path: string): string {
  const publicId = path.slice(CLOUDINARY_PATH_PREFIX.length);
  // f_auto/q_auto: Cloudinary picks the best format and quality for each device.
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_1200/${publicId}`;
}

type CloudinaryUploadResponse = { public_id?: string; error?: { message: string } };

/**
 * New photos go to Cloudinary through an unsigned upload preset. Deleting
 * needs the API secret, so it goes through the `delete-listing-photos` Edge
 * Function. Paths without the prefix are older Supabase photos and are
 * delegated to `legacy`.
 */
export class CloudinaryListingPhotoStorage implements ListingPhotoStorage {
  constructor(
    private readonly config: CloudinaryConfig,
    private readonly client: AppSupabaseClient,
    private readonly legacy: ListingPhotoStorage,
  ) {}

  async upload(vendorId: UserId, localUri: string): Promise<string> {
    // The vendor folder lets the Edge Function check ownership before deleting.
    const publicId = `${vendorId}/${uniqueName()}`;
    const form = new FormData();
    // React Native's FormData accepts a { uri, name, type } file descriptor.
    form.append('file', { uri: localUri, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob);
    form.append('upload_preset', this.config.uploadPreset);
    form.append('public_id', publicId);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${this.config.cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    });
    const result = (await response.json()) as CloudinaryUploadResponse;
    if (!response.ok || !result.public_id) {
      throw new Error(`Cloudinary upload failed: ${result.error?.message ?? response.status}`);
    }
    return `${CLOUDINARY_PATH_PREFIX}${result.public_id}`;
  }

  async remove(paths: string[]): Promise<void> {
    const publicIds = paths.filter(isCloudinaryPath).map((path) => path.slice(CLOUDINARY_PATH_PREFIX.length));
    const legacyPaths = paths.filter((path) => !isCloudinaryPath(path));

    if (legacyPaths.length > 0) await this.legacy.remove(legacyPaths);
    if (publicIds.length === 0) return;

    const { error } = await this.client.functions.invoke('delete-listing-photos', { body: { publicIds } });
    if (error) throw error;
  }
}

function uniqueName(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
