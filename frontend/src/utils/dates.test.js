import { describe, expect, it } from 'vitest';
import { formatDate, formatTime, parseDateInput, toDateInput } from './dates.js';

describe('Fechas de reservas', () => {
  it('interpreta el día como fecha local, sin desplazarlo por UTC', () => {
    const date = parseDateInput('2026-10-26');

    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(9);
    expect(date.getDate()).toBe(26);
    expect(date.getHours()).toBe(0);
    expect(formatDate('2026-10-26')).toBe('26 de octubre de 2026');
  });

  it('usa el día local incluso cerca de medianoche', () => {
    expect(toDateInput(new Date(2026, 9, 26, 23, 30))).toBe('2026-10-26');
  });

  it('acepta el 29 de febrero de un año bisiesto', () => {
    expect(toDateInput(parseDateInput('2028-02-29'))).toBe('2028-02-29');
  });

  it.each(['2026-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-10-00', '26/10/2026', '', null])(
    'rechaza una fecha inválida: %s',
    (value) => {
      expect(parseDateInput(value)).toBeNull();
      expect(formatDate(value)).toBe('Fecha no disponible');
    },
  );

  it('permite abreviar el mes para el listado', () => {
    const result = formatDate('2026-10-26', { month: 'short' });

    expect(result).toContain('26');
    expect(result).toContain('oct');
    expect(result).toContain('2026');
  });

  it('no lanza un error al recibir un Date inválido', () => {
    expect(toDateInput(new Date('inválido'))).toBe('');
  });
});

describe('Horas de reservas', () => {
  it.each([['00:00', '00:00'], ['23:59', '23:59'], ['20:30:00', '20:30']])(
    'formatea %s sin cambiar su zona horaria',
    (value, expected) => expect(formatTime(value)).toBe(expected),
  );

  it.each(['24:00', '12:60', '12:30:60', '9:00', '', null])('rechaza una hora inválida: %s', (value) => {
    expect(formatTime(value)).toBe('Hora no disponible');
  });
});
