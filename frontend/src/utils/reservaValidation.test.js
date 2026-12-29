import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toReservaPayload, validateReserva } from './reservaValidation.js';
import { stateLabel } from './content.js';

const values = { sede: 'Palermo', fecha: '2026-10-27', hora: '20:30', cantidadPersonas: '2', idCliente: '4' };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 9, 26, 15, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Validación de reservas', () => {
  it('acepta datos válidos y no exige estado al crear', () => {
    expect(validateReserva(values)).toEqual({});
    expect(validateReserva({ ...values, fecha: '2026-10-26' })).toEqual({});
  });

  it('informa todos los campos obligatorios faltantes', () => {
    expect(Object.keys(validateReserva())).toEqual(['sede', 'fecha', 'hora', 'cantidadPersonas', 'idCliente']);
  });

  it('impide una fecha pasada al crear pero permite editar una reserva histórica', () => {
    const historical = { ...values, fecha: '2026-10-25' };

    expect(validateReserva(historical)).toHaveProperty('fecha');
    expect(validateReserva(historical, { allowPast: true })).toEqual({});
  });

  it('rechaza fechas inexistentes incluso al editar', () => {
    expect(validateReserva({ ...values, fecha: '2026-02-30' }, { allowPast: true })).toHaveProperty('fecha');
  });

  it.each(['24:00', '20:99', '', null])('rechaza una hora inválida: %s', (hora) => {
    expect(validateReserva({ ...values, hora })).toHaveProperty('hora');
  });

  it.each(['', ' ', '0', '-1', '1.5', '1e2', 'abc', Infinity, true, null, Number.MAX_SAFE_INTEGER + 1])(
    'rechaza números no enteros positivos: %s',
    (invalid) => {
      const errors = validateReserva({ ...values, cantidadPersonas: invalid, idCliente: invalid });
      expect(errors).toHaveProperty('cantidadPersonas');
      expect(errors).toHaveProperty('idCliente');
    },
  );

  it.each(['pendiente', 'confirmada', 'cancelada'])('acepta el estado %s al editar', (estado) => {
    expect(validateReserva({ ...values, estado })).toEqual({});
  });

  it.each(['', 'desconocida', null])('rechaza un estado inválido: %s', (estado) => {
    expect(validateReserva({ ...values, estado })).toHaveProperty('estado');
  });

  it('convierte números y excluye el id y campos ajenos al formulario', () => {
    expect(toReservaPayload({ ...values, id: 99, extra: 'no enviar' })).toEqual({
      sede: 'Palermo',
      fecha: '2026-10-27',
      hora: '20:30',
      cantidadPersonas: 2,
      idCliente: 4,
    });
  });

  it('envía el estado al editar y normaliza las horas con segundos', () => {
    expect(toReservaPayload({ ...values, estado: 'confirmada', hora: '20:30:00' })).toMatchObject({
      hora: '20:30',
      estado: 'confirmada',
    });
  });

  it('presenta estados conocidos y conserva uno desconocido para su consulta', () => {
    expect(stateLabel('pendiente')).toBe('Pendiente');
    expect(stateLabel('otro')).toBe('otro');
    expect(stateLabel(null)).toBe('Sin estado');
  });
});
