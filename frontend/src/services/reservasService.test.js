import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from './apiClient.js';
import { createReserva, deleteReserva, getReserva, getReservas, updateReserva } from './reservasService.js';

vi.mock('./apiClient.js', () => ({ apiRequest: vi.fn() }));

const values = { fecha: '2026-11-01', hora: '20:00', cantidadPersonas: 2, idCliente: 4 };

beforeEach(() => {
  apiRequest.mockReset();
});

describe('Servicio de reservas', () => {
  it.each([
    ['listar', (options) => getReservas(options), 'reservas', {}],
    ['consultar', (options) => getReserva(7, options), 'reservas/7', {}],
    ['crear', (options) => createReserva(values, options), 'reservas', { method: 'POST', body: values }],
    ['actualizar', (options) => updateReserva(7, values, options), 'reservas/7', { method: 'PUT', body: values }],
    ['eliminar', (options) => deleteReserva(7, options), 'reservas/7', { method: 'DELETE' }],
  ])('delega %s en el cliente HTTP y permite cancelar', async (_, call, path, options) => {
    const { signal } = new AbortController();
    const data = { id: 7 };
    apiRequest.mockResolvedValue(data);

    await expect(call({ signal })).resolves.toBe(data);
    expect(apiRequest).toHaveBeenCalledExactlyOnceWith(path, { ...options, signal });
  });

  it('codifica el identificador como un único segmento de la URL', async () => {
    await getReserva('1/otra-ruta?x=2');

    expect(apiRequest).toHaveBeenCalledWith('reservas/1%2Fotra-ruta%3Fx%3D2', { signal: undefined });
  });

  it('propaga los errores para que la pantalla los muestre', async () => {
    const error = new Error('La reserva no fue encontrada.');
    apiRequest.mockRejectedValue(error);

    await expect(getReserva(99)).rejects.toBe(error);
  });
});
