import { galleryPhotos } from '../utils/media.js';

export const DEMO_KEY = 'urbano-demo-v1';

export const isDemo = () => import.meta.env.VITE_DEMO_MODE === 'true';

// Los datos de muestra guardan una clave; las fotos subidas, una data URL.
export function demoImageUrl(name) {
  return galleryPhotos.find((photo) => photo.id === name)?.src || name;
}
