// Información disponible en el boceto y las justificaciones de diseño.
export const business = {
  name: 'Urbano Cocina Americana',
  slogan: 'Lo mejor de Texas con power.',
  address: 'Av. Triunvirato',
  hours: 'Lunes a domingos · 12:00 a 00:00',
  about: 'Cocina americana inspirada en los sabores de Texas.',
};

export function mapsUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name}, ${address}`)}`;
}

export const reservaStates = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmada', label: 'Confirmada' },
  { value: 'cancelada', label: 'Cancelada' },
];

export function stateLabel(value) {
  return reservaStates.find((state) => state.value === value)?.label
    || (typeof value === 'string' && value.trim() ? value : 'Sin estado');
}
