import salon from '../assets/images/salon-ilustrativo.webp';
import burger from '../assets/images/burger-ilustrativa.webp';
import parrilla from '../assets/images/parrilla-ilustrativa.webp';
import bar from '../assets/images/bar-ilustrativo.webp';
import mesa from '../assets/images/mesa-ilustrativa.webp';
import burgerDetalle from '../assets/images/burger-detalle-ilustrativa.webp';

// Material ilustrativo: estas imágenes no representan al local ni sus platos.
export const galleryPhotos = [
  { id: 'salon', src: salon, alt: 'Salón con mesas de madera y luz cálida. Imagen ilustrativa.', title: 'Una mesa para compartir', source: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4' },
  { id: 'burger', src: burger, alt: 'Hamburguesa con vegetales sobre una mesa. Imagen ilustrativa.', title: 'Espíritu americano', author: 'Ilya Mashkov', source: 'https://unsplash.com/photos/cheeseburger-with-fresh-vegetables-_qxbJUr9RqI' },
  { id: 'bar', src: bar, alt: 'Barra de un bar con banquetas y lámparas cálidas. Imagen ilustrativa.', title: 'Luces de la ciudad', source: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b' },
  { id: 'parrilla', src: parrilla, alt: 'Carne asada sobre una tabla de madera. Imagen ilustrativa.', title: 'El sabor de las brasas', author: 'José Ignacio Pompé', source: 'https://unsplash.com/photos/person-slicing-a-meat-on-brown-wooden-board-s-Z-h0fEiBM' },
  { id: 'mesa', src: mesa, alt: 'Mesa servida con platos y copas. Imagen ilustrativa.', title: 'El próximo encuentro', source: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0' },
  { id: 'burger-detalle', src: burgerDetalle, alt: 'Detalle de una hamburguesa con queso y vegetales. Imagen ilustrativa.', title: 'Cocina con carácter', source: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd' },
];

export const heroPhoto = galleryPhotos[2];
export const aboutPhoto = galleryPhotos[1];
