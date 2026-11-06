import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiRequest } from './apiClient.js';

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('VITE_API_URL', '');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Cliente HTTP', () => {
  it('extrae data y usa /api de forma predeterminada', async () => {
    const reservas = [{ id: 1 }];
    fetchMock.mockResolvedValue(
      Response.json({ success: true, data: reservas }),
    );

    await expect(apiRequest('/reservas')).resolves.toEqual(reservas);
    expect(fetchMock).toHaveBeenCalledWith('/api/reservas', {
      credentials: 'include',
      method: 'GET',
      signal: undefined,
      headers: { Accept: 'application/json' },
    });
  });

  it('respeta la URL configurada sin duplicar separadores', async () => {
    vi.stubEnv('VITE_API_URL', ' https://api.example.com/api/// ');
    fetchMock.mockResolvedValue(Response.json({ success: true, data: [] }));

    await apiRequest('/reservas');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.example.com/api/reservas',
    );
  });

  it('envía JSON y la señal de cancelación al crear un recurso', async () => {
    const body = { cantidadPersonas: 2 };
    const { signal } = new AbortController();
    fetchMock.mockResolvedValue(
      Response.json({ success: true, data: { id: 1 } }, { status: 201 }),
    );

    await apiRequest('reservas', { method: 'POST', body, signal });

    expect(fetchMock).toHaveBeenCalledWith('/api/reservas', {
      credentials: 'include',
      method: 'POST',
      signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: '{"cantidadPersonas":2}',
    });
  });

  it('admite la eliminación actual con data null', async () => {
    fetchMock.mockResolvedValue(Response.json({ success: true, data: null }));

    await expect(
      apiRequest('reservas/1', { method: 'DELETE' }),
    ).resolves.toBeNull();
  });

  it('admite una respuesta HTTP 204 sin intentar leer JSON', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(
      apiRequest('reservas/1', { method: 'DELETE' }),
    ).resolves.toBeNull();
  });

  it.each([400, 404, 500])(
    'conserva el mensaje y el estado HTTP %i del backend',
    async (status) => {
      fetchMock.mockResolvedValue(
        Response.json(
          { success: false, message: 'La reserva no fue encontrada.' },
          { status },
        ),
      );

      await expect(apiRequest('reservas/99')).rejects.toMatchObject({
        name: 'ApiError',
        message: 'La reserva no fue encontrada.',
        status,
      });
    },
  );

  it('no muestra HTML cuando el servidor devuelve un error sin JSON', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>Error del proxy</html>', { status: 502 }),
    );

    await expect(apiRequest('reservas')).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      message: expect.stringContaining('HTTP 502'),
    });
  });

  it.each([{ data: [] }, { success: true }, null, []])(
    'rechaza una respuesta JSON que no cumple el contrato: %j',
    async (payload) => {
      fetchMock.mockResolvedValue(Response.json(payload));

      await expect(apiRequest('reservas')).rejects.toMatchObject({
        name: 'ApiError',
        status: 200,
        message: expect.stringContaining('respuesta inválida'),
      });
    },
  );

  it('rechaza JSON inválido aunque el HTTP sea exitoso', async () => {
    fetchMock.mockResolvedValue(new Response('no es JSON', { status: 200 }));

    await expect(apiRequest('reservas')).rejects.toBeInstanceOf(ApiError);
  });

  it('rechaza un fallo indicado por la API aunque el HTTP sea 200', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ success: false, message: 'Operación rechazada.' }),
    );

    await expect(apiRequest('reservas')).rejects.toMatchObject({
      message: 'Operación rechazada.',
    });
  });

  it('convierte un fallo de conexión en un mensaje comprensible', async () => {
    const cause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(cause);

    await expect(apiRequest('reservas')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message: expect.stringContaining('conectar con el servidor'),
      cause,
    });
  });

  it('conserva AbortError sin convertirlo en un fallo de conexión', async () => {
    const abort = new DOMException('Petición cancelada', 'AbortError');
    fetchMock.mockRejectedValue(abort);

    await expect(apiRequest('reservas')).rejects.toBe(abort);
  });

  it('conserva una cancelación mientras se está leyendo el cuerpo', async () => {
    const abort = new DOMException('Petición cancelada', 'AbortError');
    fetchMock.mockResolvedValue({
      status: 200,
      ok: true,
      json: vi.fn().mockRejectedValue(abort),
    });

    await expect(apiRequest('reservas')).rejects.toBe(abort);
  });
});
