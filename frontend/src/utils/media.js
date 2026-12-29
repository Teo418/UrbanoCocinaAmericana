import salon from '../assets/images/salon-ilustrativo.webp';
import bar from '../assets/images/bar-ilustrativo.webp';
import mesa from '../assets/images/mesa-ilustrativa.webp';
import happyHour from '../assets/images/happy-hour.webp';
import ribs from '../assets/images/ribs-tacos-burgers.webp';

// Fotos de la carta impresa del local.
export const heroPhoto = {
  src: ribs,
  alt: 'Ribs con barbacoa, burger con cheddar y bacon, bastones de queso y tacos sobre la mesa.',
  width: 1069,
  height: 1133,
};
export const happyHourPhoto = {
  src: happyHour,
  alt: 'Dos copas de Aperol Spritz con hielo y rodajas de naranja.',
  width: 900,
  height: 600,
};

// Material ilustrativo: estas imágenes no representan al local.
export const galleryPhotos = [
  { id: 'salon', src: salon, alt: 'Salón con mesas de madera y luz cálida. Imagen ilustrativa.', title: 'Salón', source: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4' },
  { id: 'bar', src: bar, alt: 'Barra de un bar con banquetas y lámparas cálidas. Imagen ilustrativa.', title: 'Barra', source: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b' },
  { id: 'mesa', src: mesa, alt: 'Mesa servida con platos y copas. Imagen ilustrativa.', title: 'Mesa servida', source: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0' },
];
