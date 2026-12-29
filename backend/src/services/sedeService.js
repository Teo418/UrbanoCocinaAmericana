import { all, one } from '../repositories/siteRepository.js';
import { fail } from '../utils/validation.js';
export const listSedes = () => all('SELECT * FROM sedes ORDER BY id');
export function checkSede(nombre) {
  if (
    typeof nombre !== 'string' ||
    !one('SELECT id FROM sedes WHERE nombre=?', nombre)
  )
    fail('Elegí una de nuestras sedes.');
  return nombre;
}
