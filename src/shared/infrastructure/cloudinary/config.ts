export type CloudinaryConfig = {
  cloudName: string;
  uploadPreset: string;
};

/**
 * Only public values ship with the app: the cloud name and an UNSIGNED upload
 * preset. The API secret lives in the `delete-listing-photos` Edge Function.
 */
export function readCloudinaryConfig(): CloudinaryConfig {
  return {
    cloudName: requireEnv('EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME', process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME),
    uploadPreset: requireEnv(
      'EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET',
      process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    ),
  };
}

// EXPO_PUBLIC_* values are inlined at build time, so each one must be read
// with its literal name above; this only reports a missing value.
function requireEnv(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env.local and fill it in.`);
  return value;
}
