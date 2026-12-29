import { ApiError } from '../services/apiClient.js';

const MAX_SIDE = 900;
const INVALID = 'Subí una sola imagen JPG, PNG o WebP de hasta 5 MB.';

// Reduce la foto para que entre en localStorage.
export async function readImage(file) {
  if (!file?.size) throw new ApiError('Seleccioná una imagen.', 400);
  if (
    file.size > 5 * 1024 * 1024 ||
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
  )
    throw new ApiError(INVALID, 400);

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (cause) {
    throw new ApiError(INVALID, 400, { cause });
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  context.fillStyle = '#242424';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.75);
}
