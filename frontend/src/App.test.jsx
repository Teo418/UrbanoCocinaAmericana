import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import App from './App.jsx';
let user;
const drink = {
  id: 2,
  nombre: 'Limonada demo',
  descripcion: 'Con menta',
  precio: 700000,
  disponible: false,
  destacado: false,
  categoria: 'Bebidas',
};
const product = {
  id: 1,
  nombre: 'Burger demo',
  descripcion: 'Demostración',
  precio: 850000,
  disponible: true,
  destacado: true,
  categoria: 'Demo',
};
const config = {
  nombre: 'Urbano',
  sedes: [
    { id: 1, nombre: 'Centro', direccion: 'Calle 1' },
    { id: 2, nombre: 'Norte', direccion: 'Calle 2' },
  ],
  horarios: '12 a 00',
  happyHour: 'Todos los días hasta las 23:00: Gin Tonic.',
  costoDelivery: null,
  cobertura: '',
};
function navigate(path) {
  act(() => {
    window.history.replaceState(null, '', `#${path}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
beforeEach(() => {
  user = null;
  localStorage.clear();
  sessionStorage.clear();
  navigate('/');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, options = {}) => {
      let data = url.endsWith('/auth/me')
        ? user
        : url.endsWith('/configuracion')
          ? config
          : url.endsWith('/productos')
            ? [product, drink]
            : [];
      if (url.endsWith('/auth/login')) {
        user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
        data = user;
      }
      if (url.endsWith('/pedidos') && options.method === 'POST')
        data = { id: 10 };
      if (url.endsWith('/reservas') && options.method === 'POST')
        data = { id: 7, estado: 'pendiente', ...JSON.parse(options.body) };
      return Response.json({ success: true, data });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());
it('la portada ofrece pedir y reservar, sin eventos', async () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Lo mejor de Texas con power' }),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Pedir' })).toHaveAttribute(
    'href',
    '#/menu',
  );
  expect(
    within(screen.getByRole('main')).getByRole('link', {
      name: 'Reservar mesa',
    }),
  ).toBeVisible();
  expect(
    await screen.findByRole('heading', { name: 'Burger demo' }),
  ).toBeVisible();
  expect(screen.getByRole('heading', { name: '2x1 Happy Hour' })).toBeVisible();
  expect(screen.getByText(config.happyHour)).toBeVisible();
  expect(screen.getByText('Centro y Norte')).toBeVisible();
  expect(
    screen.getByRole('link', { name: 'Cómo llegar a Norte' }).href,
  ).toContain('Calle%202');
  expect(screen.queryByText(/evento/i)).not.toBeInTheDocument();
  expect(fetch.mock.calls.some(([url]) => url.endsWith('/eventos'))).toBe(
    false,
  );
});
it('muestra una categoría por vez y no deja pedir lo que no está disponible', async () => {
  render(<App />);
  await screen.findByRole('heading', { name: 'Burger demo' });
  expect(
    screen.queryByRole('heading', { name: 'Limonada demo' }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Bebidas' }));
  expect(screen.getByRole('heading', { name: 'Limonada demo' })).toBeVisible();
  expect(screen.getByText('No disponible')).toBeVisible();
  expect(
    screen.queryByRole('button', { name: 'Agregar Limonada demo' }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('heading', { name: 'Burger demo' }),
  ).not.toBeInTheDocument();
});
it('sin cuenta conserva la reserva cargada y la envía después de ingresar', async () => {
  navigate('/reservar');
  render(<App />);
  await waitFor(() =>
    expect(fetch.mock.calls.some(([url]) => url.endsWith('/auth/me'))).toBe(
      true,
    ),
  );
  await screen.findByText('Centro y Norte');
  const values = [
    [/^Sede/, 'Norte'],
    [/^Fecha/, '2099-12-20'],
    [/^Hora/, '21:30'],
    [/^Personas/, '4'],
  ];
  for (const [label, value] of values)
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  await act(async () => {});
  fireEvent.submit(screen.getByRole('form', { name: 'Reservar mesa' }));
  await waitFor(() =>
    expect(window.location.hash).toBe('#/ingresar?volver=%2Freservar'),
  );
  expect(await screen.findByText(/Guardamos lo que cargaste/)).toBeVisible();
  fireEvent.submit(
    screen.getByRole('button', { name: 'Ingresar' }).closest('form'),
  );
  await waitFor(() => expect(window.location.hash).toBe('#/reservar'));
  for (const [label, value] of values)
    expect((await screen.findByLabelText(label)).value).toBe(value);
  fireEvent.submit(screen.getByRole('form', { name: 'Reservar mesa' }));
  expect(
    await screen.findByRole('heading', { name: 'Recibimos tu reserva' }),
  ).toBeVisible();
  const [, options] = fetch.mock.calls.find(
    ([url, o]) => url === '/api/reservas' && o.method === 'POST',
  );
  expect(JSON.parse(options.body)).toEqual({
    sede: 'Norte',
    fecha: '2099-12-20',
    hora: '21:30',
    cantidadPersonas: 4,
    idCliente: 1,
  });
  expect(sessionStorage.getItem('urbano-reserva')).toBeNull();
});
it('recuerda el modo claro u oscuro elegido', () => {
  render(<App />);
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  fireEvent.click(screen.getByRole('button', { name: 'Usar modo oscuro' }));
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(localStorage.getItem('urbano-theme')).toBe('dark');
  expect(screen.getByRole('button', { name: 'Usar modo claro' })).toBeVisible();
});
it('oculta administración para clientes y bloquea acceso directo', async () => {
  user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
  navigate('/admin');
  render(<App />);
  expect(
    await screen.findByRole('heading', { name: 'Acceso restringido' }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Mi cuenta' }));
  expect(screen.getByRole('link', { name: 'Mis fotos' })).toBeVisible();
  expect(
    screen.queryByRole('link', { name: 'Administración' }),
  ).not.toBeInTheDocument();
});
it('suma y resta platos en un pedido persistente y exige sesión para confirmar', async () => {
  navigate('/menu');
  render(<App />);
  const add = await screen.findByRole('button', { name: 'Agregar Burger demo' });
  add.focus();
  fireEvent.click(add);
  expect(add).toHaveFocus();
  fireEvent.click(add);
  expect(JSON.parse(localStorage.getItem('urbano-cart'))[0]).toMatchObject({
    id: 1,
    cantidad: 2,
  });
  expect(screen.getByText('Burger demo: 2 en tu pedido.')).toBeInTheDocument();
  navigate('/carrito');
  expect(
    (await screen.findByText('Total')).closest('p'),
  ).toHaveTextContent('17.000');
  expect(
    screen.getByRole('link', { name: 'Ingresar para confirmar' }),
  ).toBeVisible();
  expect(screen.getByRole('radio', { name: 'Delivery' })).toBeDisabled();
  const remove = screen.getByRole('button', { name: 'Quitar Burger demo' });
  fireEvent.click(remove);
  fireEvent.click(remove);
  expect(screen.getByText(/Todavía está vacío/)).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Tu pedido' })).toHaveFocus();
});
it('inicia sesión y vuelve al carrito solicitado', async () => {
  navigate('/ingresar?volver=%2Fcarrito');
  render(<App />);
  fireEvent.change(screen.getByLabelText(/^Email/), {
    target: { value: 'cliente@example.test' },
  });
  fireEvent.change(screen.getByLabelText(/^Contraseña/), {
    target: { value: 'testpassword' },
  });
  fireEvent.submit(
    screen.getByRole('button', { name: 'Ingresar' }).closest('form'),
  );
  await waitFor(() => expect(window.location.hash).toBe('#/carrito'));
  const account = await screen.findByRole('button', { name: 'Mi cuenta' });
  fireEvent.click(account);
  expect(screen.getByText('Cliente')).toBeVisible();
  fireEvent.keyDown(account, { key: 'Escape' });
  expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument();
  expect(account).toHaveFocus();
});
it('confirma un pedido y vacía el carrito solo tras el éxito', async () => {
  user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
  localStorage.setItem(
    'urbano-cart',
    JSON.stringify([{ ...product, cantidad: 2 }]),
  );
  navigate('/carrito');
  render(<App />);
  const confirm = await screen.findByRole('button', {
    name: 'Confirmar pedido',
  });
  fireEvent.click(confirm);
  expect(fetch.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false);
  fireEvent.change(screen.getByLabelText(/^¿Dónde lo retirás?/), {
    target: { value: 'Norte' },
  });
  fireEvent.click(confirm);
  await waitFor(() => expect(window.location.hash).toBe('#/pedidos'));
  expect(localStorage.getItem('urbano-cart')).toBe('[]');
  const [, options] = fetch.mock.calls.find(
    ([url, o]) => url === '/api/pedidos' && o.method === 'POST',
  );
  expect(JSON.parse(options.body)).toMatchObject({
    tipoEntrega: 'retiro',
    sede: 'Norte',
    costoEntrega: 0,
    items: [{ idProducto: 1, cantidad: 2, precio: 850000 }],
  });
});
it('el enlace de salto y las secciones conservan el foco de teclado', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: 'Saltar al contenido' }));
  expect(screen.getByRole('main')).toHaveFocus();
  navigate('/galeria');
  expect(screen.getByRole('region', { name: 'El lugar' })).toHaveFocus();
});
it('amplía la galería y permite recorrerla con teclado', async () => {
  render(<App />);
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Ampliar foto: Salón',
    }),
  );
  const dialog = screen.getByRole('dialog', { name: 'Salón' });
  fireEvent.keyDown(dialog, { key: 'ArrowRight' });
  expect(within(dialog).getByText('2 / 3')).toBeVisible();
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(dialog).not.toHaveAttribute('open');
});
