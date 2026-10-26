import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../services/apiClient.js';
import { useAsyncResource } from './useAsyncResource.js';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
}

describe('Carga asíncrona de recursos', () => {
  it('pasa de carga a éxito y entrega una señal al loader', async () => {
    const loader = vi.fn().mockResolvedValue([{ id: 1 }]);
    const { result } = renderHook(() => useAsyncResource(loader));

    expect(result.current).toMatchObject({ data: null, loading: true, error: null });
    expect(loader.mock.calls[0][0].signal.aborted).toBe(false);

    await waitFor(() => expect(result.current).toMatchObject({
      data: [{ id: 1 }], loading: false, error: null,
    }));
  });

  it('preserva el error y su estado HTTP para la pantalla', async () => {
    const error = new ApiError('La reserva no fue encontrada.', 404);
    const loader = vi.fn().mockRejectedValue(error);
    const { result } = renderHook(() => useAsyncResource(loader));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(error);
    expect(result.current.data).toBeNull();
  });

  it('usa el mensaje alternativo si no recibe un Error válido', async () => {
    const loader = vi.fn().mockRejectedValue(null);
    const { result } = renderHook(() => useAsyncResource(loader, 'No pudimos consultar las reservas.'));

    await waitFor(() => expect(result.current.error?.message).toBe('No pudimos consultar las reservas.'));
  });

  it('permite reintentar después de un fallo y mantiene reload estable', async () => {
    const loader = vi.fn().mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce([]);
    const { result } = renderHook(() => useAsyncResource(loader));
    const reload = result.current.reload;

    await waitFor(() => expect(result.current.error).not.toBeNull());
    act(() => result.current.reload());
    await waitFor(() => expect(result.current).toMatchObject({ data: [], error: null, loading: false }));

    expect(result.current.reload).toBe(reload);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(loader.mock.calls[0][0].signal.aborted).toBe(true);
  });

  it.each(['resolve', 'reject'])('ignora una respuesta antigua al cambiar de recurso (%s)', async (settle) => {
    const previous = deferred();
    const first = vi.fn().mockReturnValue(previous.promise);
    const second = vi.fn().mockResolvedValue({ id: 2 });
    const { result, rerender } = renderHook(({ loader }) => useAsyncResource(loader), {
      initialProps: { loader: first },
    });

    rerender({ loader: second });
    await waitFor(() => expect(result.current.data).toEqual({ id: 2 }));
    expect(first.mock.calls[0][0].signal.aborted).toBe(true);

    await act(async () => {
      previous[settle](settle === 'reject' ? new Error('Respuesta vieja') : { id: 1 });
    });

    expect(result.current).toMatchObject({ data: { id: 2 }, error: null, loading: false });
  });

  it('cancela la consulta cuando se desmonta la pantalla', async () => {
    const pending = deferred();
    const loader = vi.fn().mockReturnValue(pending.promise);
    const { unmount } = renderHook(() => useAsyncResource(loader));
    const { signal } = loader.mock.calls[0][0];

    unmount();
    expect(signal.aborted).toBe(true);

    await act(async () => {
      pending.reject(new DOMException('Petición cancelada', 'AbortError'));
    });
  });

  it('tolera el montaje y limpieza adicional de StrictMode', async () => {
    const previous = deferred();
    const loader = vi.fn().mockReturnValueOnce(previous.promise).mockResolvedValueOnce([{ id: 2 }]);
    const { result } = renderHook(() => useAsyncResource(loader), { wrapper: StrictMode });

    await waitFor(() => expect(result.current.data).toEqual([{ id: 2 }]));
    expect(loader.mock.calls[0][0].signal.aborted).toBe(true);

    await act(async () => previous.resolve([{ id: 1 }]));
    expect(result.current.data).toEqual([{ id: 2 }]);
  });

  it('no presenta una cancelación como error para el usuario', async () => {
    const loader = vi.fn().mockRejectedValue(new DOMException('Petición cancelada', 'AbortError'));
    const { result } = renderHook(() => useAsyncResource(loader));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
  });
});
