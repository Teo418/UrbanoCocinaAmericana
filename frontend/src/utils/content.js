// Información disponible en el boceto y las justificaciones de diseño.
export const business = {
  name: 'Urbano Cocina Americana',
  slogan: 'Lo mejor de Texas con power.',
  sedes: [
    { id: 1, nombre: 'Villa Urquiza', direccion: 'Av. Triunvirato 5700' },
    { id: 2, nombre: 'Palermo', direccion: 'José A. Cabrera 5502' },
    { id: 3, nombre: 'Belgrano', direccion: 'Montañeses 2298' },
  ],
  hours: 'Lunes a domingos · 12:00 a 00:00',
  about: 'Cocina americana inspirada en los sabores de Texas.',
};

// "Villa Urquiza, Palermo y Belgrano"
export const sedeNames = (sedes) =>
  new Intl.ListFormat('es').format(sedes.map((sede) => sede.nombre));

export function mapsUrl({ nombre, direccion }) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name}, ${direccion}, ${nombre}`)}`;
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
