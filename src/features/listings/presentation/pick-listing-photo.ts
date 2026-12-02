import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type PhotoSource = 'library' | 'camera';

export type PickPhotoResult = { status: 'picked'; uri: string } | { status: 'canceled' } | { status: 'permission_denied' };

// Phone photos are 3–8 MB; 1280 px wide JPEG at 70 % is ~200–400 KB, which keeps
// Supabase Storage small and stays far below the bucket's 2 MB limit.
const MAX_PHOTO_WIDTH = 1280;
const JPEG_QUALITY = 0.7;

export async function pickListingPhoto(source: PhotoSource): Promise<PickPhotoResult> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { status: 'permission_denied' };

  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 1 };
  const result =
    source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return { status: 'canceled' };

  const asset = result.assets[0];
  return { status: 'picked', uri: await shrinkToJpeg(asset.uri, asset.width) };
}

async function shrinkToJpeg(uri: string, width: number): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  if (width > MAX_PHOTO_WIDTH) context.resize({ width: MAX_PHOTO_WIDTH });
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
  return saved.uri;
}
