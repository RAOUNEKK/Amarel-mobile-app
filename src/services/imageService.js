import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { ApiError, request } from './api';
import { MAX_PHOTO_SIDE, MAX_UPLOAD_BYTES } from '../config';

// Shrinks a photo taken on the phone (like the owner dashboard on the website), then uploads it.
// POST /api/images sends the raw JPEG bytes and returns { url: "/api/images/<id>" }.
export async function uploadProductPhoto(uri, { width = 0, height = 0 } = {}) {
  const context = ImageManipulator.manipulate(uri);
  // only shrink large photos, never enlarge small ones
  if (Math.max(width, height) > MAX_PHOTO_SIDE) {
    context.resize(width >= height ? { width: MAX_PHOTO_SIDE } : { height: MAX_PHOTO_SIDE });
  }
  const rendered = await context.renderAsync();
  const small = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });

  const bytes = await new File(small.uri).arrayBuffer();
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'This photo is still larger than 4 MB. Please choose a smaller one.');
  }
  const data = await request('/api/images', {
    method: 'POST',
    auth: true,
    headers: { 'Content-Type': 'image/jpeg' },
    rawBody: bytes,
  });
  return data.url;
}
