import { it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const temp = mkdtempSync(join(tmpdir(), 'urbano-site-'));
process.env.DATABASE_PATH = join(temp, 'test.sqlite');
process.env.UPLOAD_DIR = join(temp, 'images');
const { default: app } = await import('../app.js');
const { getDatabase, closeDatabase } = await import('./connection.js');
const { once } = await import('node:events');
it('recorrido HTTP: permisos, carta, reservas, pedidos, fotos y eventos', async () => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(path, { cookie = '', method = 'GET', body } = {}) {
    const form = body instanceof FormData;
    const res = await fetch(base + path, {
      method,
      headers: {
        Cookie: cookie,
        ...(!form ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
    });
    const data = res.headers.get('content-type')?.includes('json')
      ? await res.json()
      : null;
    return {
      status: res.status,
      data: data?.data,
      message: data?.message,
      cookie: res.headers.get('set-cookie')?.split(';')[0],
    };
  }
  try {
    assert.equal(
      (
        await request('/categorias', {
          method: 'POST',
          body: { nombre: 'Sin acceso' },
        })
      ).status,
      401,
    );
    const account = {
      nombre: 'Ana',
      telefono: '123',
      email: 'ana@example.test',
      password: 'testpassword',
      rol: 'admin',
    };
    const first = await request('/auth/registro', {
      method: 'POST',
      body: account,
    });
    assert.equal(first.status, 201);
    assert.equal(first.data.rol, 'cliente');
    const a = first.cookie;
    const second = await request('/auth/registro', {
      method: 'POST',
      body: { ...account, email: 'otro@example.test' },
    });
    const b = second.cookie;
    assert.equal(
      (
        await request('/categorias', {
          method: 'POST',
          cookie: a,
          body: { nombre: 'Burger' },
        })
      ).status,
      403,
    );
    getDatabase()
      .prepare("UPDATE usuarios SET rol='admin' WHERE id=?")
      .run(first.data.id);
    const category = await request('/categorias', {
      method: 'POST',
      cookie: a,
      body: { nombre: 'Burger' },
    });
    const product = {
      nombre: 'Burger',
      descripcion: 'Prueba',
      precio: 123456,
      idCategoria: category.data.id,
      disponible: true,
      destacado: true,
    };
    const created = await request('/productos', {
      method: 'POST',
      cookie: a,
      body: product,
    });
    assert.equal(created.status, 201);
    const id = created.data.id;
    assert.equal(
      (
        await request('/categorias/' + category.data.id, {
          method: 'DELETE',
          cookie: a,
        })
      ).status,
      409,
    );
    assert.equal((await request('/reservas')).status, 401);
    const reserva = await request('/reservas', {
      method: 'POST',
      cookie: b,
      body: {
        fecha: '2099-12-20',
        hora: '20:00',
        cantidadPersonas: 3,
        idCliente: first.data.id,
        sede: 'Palermo',
      },
    });
    assert.equal(reserva.data.idCliente, second.data.id);
    const third = await request('/auth/registro', {
      method: 'POST',
      body: { ...account, email: 'tercero@example.test' },
    });
    assert.equal(
      (await request('/reservas/' + reserva.data.id, { cookie: third.cookie }))
        .status,
      404,
    );
    await request('/reservas/' + reserva.data.id, {
      method: 'PUT',
      cookie: a,
      body: { estado: 'confirmada' },
    });
    const edited = await request('/reservas/' + reserva.data.id, {
      method: 'PUT',
      cookie: b,
      body: {
        fecha: '2099-12-21',
        hora: '21:00',
        cantidadPersonas: 4,
        idCliente: first.data.id,
        estado: 'confirmada',
        sede: 'Belgrano',
      },
    });
    assert.equal(edited.data.estado, 'pendiente');
    assert.equal(edited.data.sede, 'Belgrano');
    assert.equal(edited.data.idCliente, second.data.id);
    const order = {
      tipoEntrega: 'retiro',
      sede: 'Palermo',
      costoEntrega: 0,
      total: 1,
      items: [{ idProducto: id, cantidad: 2, precio: 123456 }],
    };
    const pedido = await request('/pedidos', {
      method: 'POST',
      cookie: b,
      body: order,
    });
    assert.equal(pedido.status, 201);
    assert.equal(pedido.data.total, 246912);
    assert.equal(pedido.data.sede, 'Palermo');
    assert.equal(
      (
        await request('/pedidos', {
          method: 'POST',
          cookie: b,
          body: { ...order, sede: 'Inexistente' },
        })
      ).status,
      400,
    );
    assert.equal(
      (await request('/pedidos/' + pedido.data.id, { cookie: third.cookie }))
        .status,
      404,
    );
    assert.equal(
      (
        await request('/pedidos/' + pedido.data.id, {
          method: 'PUT',
          cookie: b,
          body: { estado: 'completado' },
        })
      ).status,
      400,
    );
    await request('/productos/' + id, {
      method: 'PUT',
      cookie: a,
      body: { ...product, precio: 150000 },
    });
    assert.equal(
      (await request('/pedidos', { method: 'POST', cookie: b, body: order }))
        .status,
      409,
    );
    assert.equal(
      (await request('/pedidos/' + pedido.data.id, { cookie: b })).data.items[0]
        .precio,
      123456,
    );
    assert.equal(
      (
        await request('/pedidos', {
          method: 'POST',
          cookie: b,
          body: { ...order, tipoEntrega: 'delivery', direccion: 'Casa' },
        })
      ).status,
      400,
    );
    await request('/configuracion', {
      method: 'PUT',
      cookie: a,
      body: {
        nombre: 'Urbano',
        horarios: '12 a 00',
        happyHour: '',
        costoDelivery: 10000,
        cobertura: 'Demostración',
      },
    });
    const config = await request('/configuracion');
    assert.equal(config.data.happyHour, '');
    assert.deepEqual(
      config.data.sedes.map((s) => s.nombre),
      ['Villa Urquiza', 'Palermo', 'Belgrano'],
    );
    const sede = { nombre: 'Caballito', direccion: 'Calle 1' };
    const sedes = (method, body, { cookie = a, id = '' } = {}) =>
      request(`/sedes${id && `/${id}`}`, { method, cookie, body });
    assert.equal((await sedes('POST', sede, { cookie: b })).status, 403);
    const { data: nueva } = await sedes('POST', sede);
    assert.equal((await sedes('POST', sede)).status, 409);
    const editada = await sedes(
      'PUT',
      { ...sede, direccion: 'Calle 2' },
      { id: nueva.id },
    );
    assert.equal(editada.data.direccion, 'Calle 2');
    assert.equal((await sedes('PUT', { ...sede, nombre: 'Otra' }, { id: 999 })).status, 404);
    for (const { id: other } of config.data.sedes)
      assert.equal(
        (await sedes('DELETE', undefined, { id: other })).status,
        200,
      );
    assert.equal(
      (await sedes('DELETE', undefined, { id: nueva.id })).status,
      409,
    );
    const delivery = await request('/pedidos', {
      method: 'POST',
      cookie: b,
      body: {
        ...order,
        tipoEntrega: 'delivery',
        direccion: 'Casa',
        costoEntrega: 10000,
        items: [{ idProducto: id, cantidad: 1, precio: 150000 }],
      },
    });
    assert.equal(delivery.data.total, 160000);
    assert.equal(delivery.data.sede, '');
    await request('/pedidos/' + pedido.data.id, {
      method: 'PUT',
      cookie: b,
      body: { estado: 'cancelado' },
    });
    assert.equal(
      (
        await request('/pedidos/' + pedido.data.id, {
          method: 'PUT',
          cookie: a,
          body: { estado: 'completado' },
        })
      ).status,
      409,
    );
    const pending = await request('/eventos', {
      method: 'POST',
      cookie: a,
      body: {
        nombre: 'Evento',
        fecha: '2099-12-20',
        descripcion: 'Demo',
        estado: 'borrador',
      },
    });
    assert.equal((await request('/eventos')).data.length, 0);
    await request('/eventos/' + pending.data.id, {
      method: 'PUT',
      cookie: a,
      body: { ...pending.data, estado: 'publicado' },
    });
    assert.equal((await request('/eventos')).data.length, 1);
    const form = new FormData();
    form.append('descripcion', 'Foto de prueba');
    form.append(
      'imagen',
      new Blob(
        [
          Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
            'base64',
          ),
        ],
        { type: 'image/png' },
      ),
      'test.png',
    );
    const photo = await request('/fotos', {
      method: 'POST',
      cookie: b,
      body: form,
    });
    assert.equal(photo.status, 201);
    assert.equal((await request('/fotos')).data.length, 0);
    assert.equal((await request('/imagenes/' + photo.data.imagen)).status, 404);
    assert.equal(
      (await request('/imagenes/' + photo.data.imagen, { cookie: b })).status,
      200,
    );
    await request('/fotos/' + photo.data.id, {
      method: 'PUT',
      cookie: a,
      body: { estado: 'aprobada' },
    });
    assert.equal((await request('/imagenes/' + photo.data.imagen)).status, 200);
    await request('/fotos/' + photo.data.id, { method: 'DELETE', cookie: a });
    assert.equal((await request('/imagenes/' + photo.data.imagen)).status, 404);
    const bad = new FormData();
    bad.append('descripcion', 'Inválida');
    bad.append(
      'imagen',
      new Blob(['not image'], { type: 'image/png' }),
      'bad.png',
    );
    assert.equal(
      (await request('/fotos', { method: 'POST', cookie: b, body: bad }))
        .status,
      400,
    );
    await request('/auth/logout', { method: 'POST', cookie: b });
    assert.equal((await request('/pedidos', { cookie: b })).status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    closeDatabase();
    rmSync(temp, { recursive: true, force: true });
  }
});
