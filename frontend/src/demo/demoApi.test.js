import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../services/apiClient.js';
import { imageUrl } from '../services/siteService.js';
import { safeImageUrl } from '../utils/format.js';
import { DEMO_KEY } from './mode.js';
import { DEMO_ADMIN } from './seed.js';

const post = (path, body) => apiRequest(path, { method: 'POST', body });
const put = (path, body) => apiRequest(path, { method: 'PUT', body });
const del = (path) => apiRequest(path, { method: 'DELETE' });
const customer = {
  nombre: 'Ana',
  telefono: '11 1234',
  email: 'Ana@Example.com',
  password: 'clave-larga',
};
const futureReservation = {
  fecha: '2999-01-10',
  hora: '21:00',
  cantidadPersonas: 2,
  sede: 'Palermo',
};
const orderFor = (product, extra = {}) => ({
  tipoEntrega: 'retiro',
  direccion: '',
  sede: 'Belgrano',
  costoEntrega: 0,
  items: [{ idProducto: product.id, cantidad: 2, precio: product.precio }],
  ...extra,
});
let fetchMock;

beforeEach(() => {
  localStorage.clear();
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('VITE_DEMO_MODE', 'true');
});

afterEach(() => {
  expect(fetchMock).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Demo sin backend', () => {
  it('muestra carta, configuración y eventos sin iniciar sesión', async () => {
    const products = await apiRequest('productos');
    expect(products.filter((p) => p.destacado)).toHaveLength(7);
    expect(products.every((p) => p.categoria)).toBe(true);
    expect(await apiRequest('eventos')).toEqual([]);
    expect((await apiRequest('configuracion')).costoDelivery).toBeGreaterThan(0);
    expect(await apiRequest('auth/me')).toBeNull();
  });

  it('pide una sede válida, la administra y conserva el historial', async () => {
    await post('auth/registro', customer);
    const [product] = await apiRequest('productos');
    for (const sede of ['', 'Inexistente']) {
      await expect(
        post('pedidos', orderFor(product, { sede })),
      ).rejects.toMatchObject({ status: 400 });
      await expect(
        post('reservas', { ...futureReservation, sede }),
      ).rejects.toMatchObject({ status: 400 });
    }
    const { id, sede } = await post('reservas', futureReservation);
    expect(sede).toBe('Palermo');
    await expect(
      post('sedes', { nombre: 'Otra', direccion: 'Calle 1' }),
    ).rejects.toMatchObject({ status: 403 });

    await post('auth/login', DEMO_ADMIN);
    const { sedes } = await apiRequest('configuracion');
    expect(sedes.map((s) => s.nombre)).toEqual([
      'Villa Urquiza',
      'Palermo',
      'Belgrano',
    ]);
    const added = await post('sedes', { nombre: 'Otra', direccion: 'Calle 1' });
    await expect(
      put(`sedes/${added.id}`, { nombre: 'Belgrano', direccion: 'Calle 1' }),
    ).rejects.toMatchObject({ status: 409 });
    for (const venue of sedes) await del(`sedes/${venue.id}`);
    await expect(del(`sedes/${added.id}`)).rejects.toMatchObject({
      status: 409,
    });
    expect(
      await put(`reservas/${id}`, { estado: 'confirmada' }),
    ).toMatchObject({ sede: 'Palermo', estado: 'confirmada' });
  });

  it('exige sesión para pedir, reservar y consultar', async () => {
    const [product] = await apiRequest('productos');
    for (const request of [
      () => post('pedidos', orderFor(product)),
      () => post('reservas', futureReservation),
      () => apiRequest('pedidos'),
      () => apiRequest('fotos?propias=1'),
    ])
      await expect(request()).rejects.toMatchObject({ status: 401 });
  });

  it('completa el recorrido: el cliente pide y reserva, administración gestiona', async () => {
    await post('auth/registro', customer);
    const [product] = await apiRequest('productos');
    const order = await post('pedidos', orderFor(product));
    const reservation = await post('reservas', futureReservation);
    expect(order.total).toBe(product.precio * 2);
    expect(await apiRequest('pedidos')).toHaveLength(1);
    expect(await apiRequest('reservas')).toHaveLength(1);

    await post('auth/logout');
    await post('auth/login', DEMO_ADMIN);
    expect((await apiRequest('pedidos')).map((p) => p.id)).toContain(order.id);
    await put(`pedidos/${order.id}`, { estado: 'completado' });
    await put(`reservas/${reservation.id}`, {
      ...reservation,
      estado: 'confirmada',
    });
    await expect(
      put(`pedidos/${order.id}`, { estado: 'cancelado' }),
    ).rejects.toMatchObject({ status: 409 });

    await post('auth/logout');
    await post('auth/login', customer);
    expect(await apiRequest(`pedidos/${order.id}`)).toMatchObject({
      estado: 'completado',
    });
    expect(await apiRequest(`reservas/${reservation.id}`)).toMatchObject({
      estado: 'confirmada',
    });
  });

  it('aplica delivery y rechaza precios o costos desactualizados', async () => {
    await post('auth/registro', customer);
    const [product] = await apiRequest('productos');
    const { costoDelivery } = await apiRequest('configuracion');
    const delivery = {
      tipoEntrega: 'delivery',
      direccion: 'Calle 1',
      costoEntrega: costoDelivery,
    };
    expect((await post('pedidos', orderFor(product, delivery))).total).toBe(
      product.precio * 2 + costoDelivery,
    );
    await expect(
      post('pedidos', orderFor(product, { ...delivery, costoEntrega: 0 })),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      post('pedidos', orderFor({ ...product, precio: 1 })),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('el cliente edita y cancela lo suyo, sin acceder a lo ajeno', async () => {
    await post('auth/registro', customer);
    const { id } = await post('reservas', futureReservation);
    expect(
      await put(`reservas/${id}`, { ...futureReservation, hora: '22:00' }),
    ).toMatchObject({ hora: '22:00', estado: 'pendiente' });
    expect(
      await put(`reservas/${id}`, { estado: 'cancelada' }),
    ).toMatchObject({ estado: 'cancelada' });
    await expect(
      put(`reservas/${id}`, futureReservation),
    ).rejects.toMatchObject({ status: 409 });
    await expect(del(`reservas/${id}`)).rejects.toMatchObject({ status: 403 });
    await expect(apiRequest('reservas/1')).rejects.toMatchObject({
      status: 404,
    });
    await expect(apiRequest('pedidos/1')).rejects.toMatchObject({
      status: 404,
    });
    await expect(
      post('categorias', { nombre: 'Desayunos' }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('valida cuentas y no guarda la contraseña escrita', async () => {
    await post('auth/registro', customer);
    expect(localStorage.getItem(DEMO_KEY)).not.toContain(customer.password);
    await expect(post('auth/registro', customer)).rejects.toMatchObject({
      status: 409,
    });
    for (const body of [
      { ...customer, password: 'otra-clave' },
      { ...DEMO_ADMIN, password: 'otra-clave' },
      { email: 'cliente@urbano.demo', password: 'cualquiera' },
      { email: 'nadie@example.com', password: 'cualquiera' },
    ])
      await expect(post('auth/login', body)).rejects.toMatchObject({
        status: 401,
      });
  });

  it('administración gestiona carta, eventos y configuración', async () => {
    await post('auth/login', DEMO_ADMIN);
    const category = await post('categorias', { nombre: 'Desayunos' });
    const product = await post('productos', {
      nombre: 'Brownie',
      descripcion: 'Con helado',
      precio: 500000,
      idCategoria: category.id,
      disponible: true,
      destacado: false,
    });
    await expect(del(`categorias/${category.id}`)).rejects.toMatchObject({
      status: 409,
    });
    await put(`productos/${product.id}`, { ...product, disponible: false });
    expect(
      (await apiRequest('productos')).find((p) => p.id === product.id),
    ).toMatchObject({ disponible: false, categoria: 'Desayunos' });

    const event = await post('eventos', {
      nombre: 'Prueba',
      fecha: '2999-01-01',
      descripcion: 'Texto',
      estado: 'borrador',
    });
    await del(`eventos/${event.id}`);
    const config = await apiRequest('configuracion');
    await put('configuracion', { ...config, horarios: 'Solo noche' });
    expect((await apiRequest('configuracion')).horarios).toBe('Solo noche');
  });

  it('publica una foto únicamente después de su aprobación', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ width: 1800, height: 900, close: vi.fn() })),
    );
    const dataUrl = 'data:image/jpeg;base64,AAAA';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(dataUrl);

    await post('auth/registro', customer);
    const form = new FormData();
    form.append('imagen', new File(['x'], 'foto.png', { type: 'image/png' }));
    form.append('descripcion', 'Mi burger');
    const photo = await post('fotos', form);
    expect(photo).toMatchObject({ estado: 'pendiente', imagen: dataUrl });
    expect(await apiRequest('fotos')).toEqual([]);

    await post('auth/login', DEMO_ADMIN);
    await put(`fotos/${photo.id}`, { estado: 'aprobada' });
    await post('auth/logout');
    expect(await apiRequest('fotos')).toHaveLength(1);
    expect(safeImageUrl(imageUrl(dataUrl))).toBe(dataUrl);
    vi.restoreAllMocks();
  });

  it('rechaza archivos que no son imágenes', async () => {
    await post('auth/registro', customer);
    const form = new FormData();
    form.append('imagen', new File(['x'], 'a.txt', { type: 'text/plain' }));
    form.append('descripcion', 'Texto');
    await expect(post('fotos', form)).rejects.toMatchObject({ status: 400 });
  });

  it('no guarda cambios parciales y avisa si falta espacio', async () => {
    await post('auth/registro', customer);
    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('lleno', 'QuotaExceededError');
      });
    await expect(post('reservas', futureReservation)).rejects.toMatchObject({
      name: 'ApiError',
      message: expect.stringContaining('espacio'),
    });
    spy.mockRestore();
    expect(await apiRequest('reservas')).toEqual([]);
  });

  it('se recupera si los datos guardados están dañados', async () => {
    localStorage.setItem(DEMO_KEY, '{roto');
    expect((await apiRequest('productos')).length).toBeGreaterThan(0);
  });
});
