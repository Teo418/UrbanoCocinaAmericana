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
  direccion: 'Local',
  horarios: '12 a 00',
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
  navigate('/');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, options = {}) => {
      let data = url.endsWith('/auth/me')
        ? user
        : url.endsWith('/configuracion')
          ? config
          : url.endsWith('/productos')
            ? [product]
            : [];
      if (url.endsWith('/auth/login')) {
        user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
        data = user;
      }
      if (url.endsWith('/pedidos') && options.method === 'POST')
        data = { id: 10 };
      return Response.json({ success: true, data });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());
it('conserva el boceto y carga destacados desde la API', async () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Urbano Cocina Americana' }),
  ).toBeVisible();
  expect(
    screen.getByRole('heading', { name: '¿Quiénes somos?' }),
  ).toBeVisible();
  expect(
    await screen.findByRole('heading', { name: 'Burger demo' }),
  ).toBeVisible();
  expect(fetch.mock.calls.some(([url]) => url === '/api/productos')).toBe(true);
});
it('ofrece acceso al intentar reservar sin cuenta', async () => {
  navigate('/reservar');
  render(<App />);
  expect(
    await screen.findByRole('heading', { name: 'Ingresá a tu cuenta' }),
  ).toBeVisible();
  expect(screen.queryByRole('form')).not.toBeInTheDocument();
});
it('oculta administración para clientes y bloquea acceso directo', async () => {
  user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
  navigate('/admin');
  render(<App />);
  expect(
    await screen.findByRole('heading', { name: 'Acceso restringido' }),
  ).toBeVisible();
  expect(
    screen.queryByRole('link', { name: 'Administración' }),
  ).not.toBeInTheDocument();
});
it('agrega productos al carrito persistente y exige sesión para confirmar', async () => {
  navigate('/menu');
  render(<App />);
  fireEvent.click(
    await screen.findByRole('button', { name: 'Agregar al carrito' }),
  );
  expect(JSON.parse(localStorage.getItem('urbano-cart'))[0]).toMatchObject({
    id: 1,
    cantidad: 1,
  });
  navigate('/carrito');
  expect(await screen.findByText('Total:', { exact: false })).toHaveTextContent(
    '8.500',
  );
  expect(
    screen.getByRole('link', { name: 'Ingresar para confirmar' }),
  ).toBeVisible();
  expect(screen.getByRole('option', { name: 'Delivery' })).toBeDisabled();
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
  expect(
    await screen.findByRole('button', { name: 'Salir (Cliente)' }),
  ).toBeVisible();
});
it('confirma un pedido y vacía el carrito solo tras el éxito', async () => {
  user = { id: 1, nombre: 'Cliente', rol: 'cliente' };
  localStorage.setItem(
    'urbano-cart',
    JSON.stringify([{ ...product, cantidad: 2 }]),
  );
  navigate('/carrito');
  render(<App />);
  fireEvent.click(
    await screen.findByRole('button', { name: 'Confirmar pedido' }),
  );
  await waitFor(() => expect(window.location.hash).toBe('#/pedidos'));
  expect(localStorage.getItem('urbano-cart')).toBe('[]');
  const [, options] = fetch.mock.calls.find(
    ([url, o]) => url === '/api/pedidos' && o.method === 'POST',
  );
  expect(JSON.parse(options.body)).toMatchObject({
    tipoEntrega: 'retiro',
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
      name: 'Ampliar imagen: Una mesa para compartir',
    }),
  );
  const dialog = screen.getByRole('dialog', { name: 'Ver imagen' });
  fireEvent.keyDown(dialog, { key: 'ArrowRight' });
  expect(within(dialog).getByText('2 / 6')).toBeVisible();
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(dialog).not.toHaveAttribute('open');
});
