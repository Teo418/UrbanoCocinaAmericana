import { StrictMode } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

vi.mock('../components/Session.jsx', () => ({
  SessionProvider: ({ children }) => children,
  Access: ({ children }) => children,
  AccountLinks: () => null,
  useSession: () => ({ user: { id: 12, nombre: 'Admin', rol: 'admin' } }),
}));
vi.mock('../services/siteService.js', async (original) => ({
  ...(await original()),
  getConfig: async () => ({
    sedes: [
      { id: 1, nombre: 'Villa Urquiza', direccion: 'Calle 1' },
      { id: 2, nombre: 'Palermo', direccion: 'Calle 2' },
    ],
    horarios: '12 a 00',
  }),
}));

const example = {
  id: 1,
  sede: 'Palermo',
  fecha: '2099-12-20',
  hora: '21:30',
  cantidadPersonas: 2,
  idCliente: 12,
  estado: 'pendiente',
};
let records;
let nextId;

function reply(data, status = 200) {
  return Response.json({ success: true, data }, { status });
}

function failure(message = 'No se pudo guardar la reserva.', status = 500) {
  return Response.json({ success: false, message }, { status });
}

async function fakeApi(url, { method = 'GET', body } = {}) {
  const id = Number(url.split('/').at(-1));
  const item = records.find((record) => record.id === id);
  if (method === 'POST') {
    const created = { id: nextId++, estado: 'pendiente', ...JSON.parse(body) };
    records.push(created);
    return reply(created, 201);
  }
  if (url.endsWith('/reservas')) return reply(records);
  if (!item) return failure('La reserva no existe.', 404);
  if (method === 'PUT') Object.assign(item, JSON.parse(body));
  if (method === 'DELETE')
    records = records.filter((record) => record.id !== id);
  return reply(method === 'DELETE' ? null : item);
}

function navigate(path) {
  act(() => {
    window.history.replaceState(null, '', `#${path}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

function start(path = '/reservar') {
  navigate(path);
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

function fill(values = {}) {
  const fields = {
    Sede: 'Palermo',
    Fecha: '2099-12-20',
    Hora: '21:30',
    Personas: '3',
    ...values,
  };
  for (const [label, value] of Object.entries(fields)) {
    fireEvent.change(screen.getByLabelText(new RegExp(`^${label}`)), {
      target: { value },
    });
  }
}

function submit(name = 'Reservar mesa') {
  fireEvent.submit(screen.getByRole('form', { name }));
}

function requests(method) {
  return fetch.mock.calls.filter(([, options]) => options.method === method);
}

beforeEach(() => {
  sessionStorage.clear();
  records = [];
  nextId = 1;
  vi.stubGlobal('fetch', vi.fn(fakeApi));
});

afterEach(() => vi.unstubAllGlobals());

describe('Alta y edición de reservas desde la interfaz', () => {
  it('valida campos, asocia errores y enfoca el primero sin enviar una petición', () => {
    start();
    submit();
    expect(screen.getByLabelText(/^Sede/)).toHaveFocus();
    const hora = screen.getByLabelText(/^Hora/);
    expect(hora).toHaveAttribute('aria-invalid', 'true');
    expect(hora).toHaveAccessibleDescription(
      'Ingresá una hora válida en formato HH:mm.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Revisá los campos señalados',
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it('crea con números reales, muestra confirmación pendiente y permite otra solicitud', async () => {
    start();
    fill();
    submit();
    const heading = await screen.findByRole('heading', {
      name: 'Recibimos tu reserva',
    });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByText('Pendiente')).toBeVisible();
    expect(screen.getByText('#1')).toBeVisible();
    expect(screen.getByText(/Falta que el local la confirme/)).toBeVisible();
    expect(JSON.parse(requests('POST')[0][1].body)).toEqual({
      sede: 'Palermo',
      fecha: '2099-12-20',
      hora: '21:30',
      cantidadPersonas: 3,
      idCliente: 12,
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Recibimos tu solicitud',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Hacer otra reserva' }),
    );
    expect(screen.getByRole('form')).toBeVisible();
    expect(
      screen.queryByLabelText(/^Número de cliente/),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Sede/)).toHaveFocus();
    expect(requests('POST')).toHaveLength(1);
  });

  it('preserva los datos cuando falla el envío y permite reintentar', async () => {
    fetch.mockResolvedValueOnce(
      failure('El servidor está ocupado. Intentá nuevamente.'),
    );
    start();
    fill();
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servidor está ocupado',
    );
    expect(screen.getByLabelText(/^Personas/)).toHaveValue(3);
    expect(
      screen.getByRole('button', { name: 'Reservar mesa' }),
    ).toBeEnabled();
    submit();
    expect(
      await screen.findByRole('heading', { name: 'Recibimos tu reserva' }),
    ).toBeVisible();
    expect(requests('POST')).toHaveLength(2);
  });

  it('bloquea doble envío mientras la mutación está pendiente', async () => {
    let resolve;
    fetch.mockReturnValueOnce(
      new Promise((done) => {
        resolve = done;
      }),
    );
    start();
    fill();
    submit();
    submit();
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled();
    expect(screen.getByLabelText(/^Hora/)).toBeDisabled();
    expect(requests('POST')).toHaveLength(1);
    await act(async () => resolve(reply({ ...example, cantidadPersonas: 3 })));
    expect(
      await screen.findByRole('heading', { name: 'Recibimos tu reserva' }),
    ).toBeVisible();
  });

  it('carga y edita una reserva histórica sin mandar el identificador en el cuerpo', async () => {
    records = [{ ...example, fecha: '2000-01-01' }];
    start('/reservas/1/editar');
    await screen.findByRole('form', { name: 'Editar reserva' });
    expect(screen.getByLabelText(/^Fecha/)).toHaveValue('2000-01-01');
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Estado de la reserva' }),
      { target: { value: 'confirmada' } },
    );
    submit('Editar reserva');
    expect(
      await screen.findByRole('heading', { name: 'Cambios guardados' }),
    ).toBeVisible();
    expect(screen.getByText('Confirmada')).toBeVisible();
    const [url, options] = requests('PUT')[0];
    expect(url).toBe('/api/reservas/1');
    expect(JSON.parse(options.body)).toEqual({
      sede: 'Palermo',
      fecha: '2000-01-01',
      hora: '21:30',
      cantidadPersonas: 2,
      idCliente: 12,
      estado: 'confirmada',
    });
  });

  it('reinicia formulario y resultado al cambiar de ID o de edición a creación', async () => {
    records = [{ ...example }, { ...example, id: 2, cantidadPersonas: 5 }];
    start('/reservas/1/editar');
    await screen.findByRole('form');
    submit('Editar reserva');
    await screen.findByRole('heading', { name: 'Cambios guardados' });
    navigate('/reservas/2/editar');
    await screen.findByRole('form');
    expect(screen.getByLabelText(/^Personas/)).toHaveValue(5);
    navigate('/reservar');
    expect(
      screen.getByRole('form', { name: 'Reservar mesa' }),
    ).toBeVisible();
    expect(screen.getByLabelText(/^Personas/)).toHaveValue(null);
    expect(
      screen.queryByLabelText('Estado de la reserva'),
    ).not.toBeInTheDocument();
  });

  it('muestra un 404 recuperable y notificado al editar una reserva inexistente', async () => {
    start('/reservas/999/editar');
    expect(await screen.findByText('Esta reserva ya no existe')).toBeVisible();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La reserva no existe.',
    );
    expect(
      screen.getByRole('button', { name: /Volver a intentar/ }),
    ).toBeEnabled();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });
});

describe('Consulta y eliminación de reservas', () => {
  it('muestra carga y luego un estado vacío con acceso al alta', async () => {
    let resolve;
    // StrictMode realiza un montaje de prueba; ambas consultas comparten la respuesta.
    fetch.mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    start('/reservas');
    expect(screen.getByText('Cargando…')).toBeVisible();
    await act(async () => resolve(reply([])));
    expect(await screen.findByText('Todavía no hay reservas')).toBeVisible();
    expect(screen.getByRole('link', { name: /Nueva reserva/ })).toHaveAttribute(
      'href',
      '#/reservar',
    );
  });

  it('notifica una falla de conexión una sola vez y permite recargar', async () => {
    fetch.mockRejectedValue(new TypeError('offline'));
    start('/reservas');
    expect(
      await screen.findByText('No pudimos cargar las reservas'),
    ).toBeVisible();
    expect(await screen.findAllByRole('alert')).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos conectar');
    fetch.mockImplementation(fakeApi);
    fireEvent.click(screen.getByRole('button', { name: /Volver a intentar/ }));
    expect(await screen.findByText('Todavía no hay reservas')).toBeVisible();
  });

  it('combina filtros por cliente, fecha y estado y permite limpiarlos sin más consultas', async () => {
    records = [
      { ...example },
      { ...example, id: 2, fecha: '2099-12-21', estado: 'confirmada' },
      { ...example, id: 3, idCliente: 8, sede: 'Belgrano' },
    ];
    start('/reservas');
    await screen.findByRole('table');
    const calls = fetch.mock.calls.length;
    fireEvent.change(screen.getByLabelText('Sede'), {
      target: { value: 'Belgrano' },
    });
    expect(screen.getByRole('status')).toHaveTextContent('1 reserva de 3');
    fireEvent.change(screen.getByLabelText('Sede'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Número de reserva o cliente'), {
      target: { value: '#12' },
    });
    expect(screen.getByRole('status')).toHaveTextContent('2 reservas de 3');
    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'confirmada' },
    });
    expect(screen.getByRole('status')).toHaveTextContent('1 reserva de 3');
    fireEvent.change(screen.getByLabelText('Fecha'), {
      target: { value: '2099-12-20' },
    });
    expect(screen.getByText('No hay reservas con esos filtros')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByRole('status')).toHaveTextContent('3 reservas');
    expect(fetch).toHaveBeenCalledTimes(calls);
  });

  it('consulta el detalle por API en un diálogo y enlaza a la edición', async () => {
    records = [{ ...example }];
    start('/reservas');
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Ver detalle de la reserva 1',
      }),
    );
    const dialog = screen.getByRole('dialog', {
      name: 'Detalle de la reserva',
    });
    expect(await within(dialog).findByText('21:30')).toBeVisible();
    expect(
      within(dialog).getByRole('link', { name: /Editar reserva/ }),
    ).toHaveAttribute('href', '#/reservas/1/editar');
    expect(fetch.mock.calls.some(([url]) => url === '/api/reservas/1')).toBe(
      true,
    );
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(dialog).not.toHaveAttribute('open');
  });

  it('notifica un error de detalle dentro del diálogo y ofrece reintentar', async () => {
    records = [{ ...example }];
    start('/reservas');
    await screen.findByRole('table');
    fetch.mockImplementation(() =>
      Promise.resolve(failure('No se pudo consultar el detalle.')),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Ver detalle de la reserva 1' }),
    );
    const dialog = screen.getByRole('dialog');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'No se pudo consultar el detalle.',
    );
    fetch.mockImplementation(fakeApi);
    fireEvent.click(
      within(dialog).getByRole('button', { name: /Volver a intentar/ }),
    );
    expect(await within(dialog).findByText('21:30')).toBeVisible();
  });

  it('requiere confirmación y cancelar no elimina registros', async () => {
    records = [{ ...example }];
    start('/reservas');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Eliminar reserva 1' }),
    );
    const dialog = screen.getByRole('dialog', {
      name: '¿Eliminar esta reserva?',
    });
    expect(
      within(dialog).getByText(/Esta acción no se puede deshacer/),
    ).toBeVisible();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Conservar reserva' }),
    );
    expect(dialog).not.toHaveAttribute('open');
    expect(requests('DELETE')).toHaveLength(0);
    expect(
      screen.getByRole('button', { name: 'Ver detalle de la reserva 1' }),
    ).toBeVisible();
  });

  it('bloquea doble eliminación y Escape durante la espera, y actualiza el listado al finalizar', async () => {
    records = [{ ...example }];
    start('/reservas');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Eliminar reserva 1' }),
    );
    const dialog = screen.getByRole('dialog');
    let resolve;
    fetch.mockImplementationOnce(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    const remove = within(dialog).getByRole('button', {
      name: 'Eliminar reserva',
    });
    fireEvent.click(remove);
    fireEvent.click(remove);
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(dialog).toHaveAttribute('open');
    expect(
      within(dialog).getByRole('button', { name: 'Guardando…' }),
    ).toBeDisabled();
    expect(requests('DELETE')).toHaveLength(1);
    records = [];
    await act(async () => resolve(reply(null)));
    await screen.findByText('Todavía no hay reservas');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reservas del local' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent(
      'se eliminó correctamente',
    );
  });

  it('conserva el registro ante una eliminación fallida y permite reintentar', async () => {
    records = [{ ...example }];
    start('/reservas');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Eliminar reserva 1' }),
    );
    const dialog = screen.getByRole('dialog');
    fetch.mockResolvedValueOnce(
      failure('La eliminación falló. Volvé a intentar.'),
    );
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Eliminar reserva' }),
    );
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'La eliminación falló',
    );
    expect(records).toHaveLength(1);
    await waitFor(() =>
      expect(
        within(dialog).getByRole('button', { name: 'Eliminar reserva' }),
      ).toBeEnabled(),
    );
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Eliminar reserva' }),
    );
    expect(await screen.findByText('Todavía no hay reservas')).toBeVisible();
    expect(records).toHaveLength(0);
  });
});
