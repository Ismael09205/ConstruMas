import type { UserId } from '@/shared/domain/ids';

import type { ListingPhotoStorage } from './ports';

/**
 * Uploads the photos, runs `save` with their paths, and deletes the uploads
 * again if saving fails, so a failed publish never leaves orphan files.
 */
export async function saveWithUploadedPhotos<Result>(
  storage: ListingPhotoStorage,
  vendorId: UserId,
  localUris: string[],
  save: (uploadedPaths: string[]) => Promise<Result>,
): Promise<Result> {
  const uploadedPaths = await Promise.all(localUris.map((uri) => storage.upload(vendorId, uri)));
  try {
    return await save(uploadedPaths);
  } catch (error) {
    await storage.remove(uploadedPaths);
    throw error;
  }
}
