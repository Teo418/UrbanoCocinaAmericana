// Backend simulado para la demo. Replica las reglas de backend/src y guarda
// todo en localStorage: los datos no salen del navegador.
import { ApiError } from '../services/apiClient.js';
import { isValidTime, parseDateInput, toDateInput } from '../utils/dates.js';
import { dishUrl } from './carta.js';
import { createSeed, DEMO_ADMIN } from './seed.js';
import { readImage } from './image.js';
import { DEMO_KEY } from './mode.js';

function fail(message, status = 400) {
  throw new ApiError(message, status);
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
    if (saved?.usuarios) return saved;
  } catch {
    // Datos ilegibles: se empieza de nuevo con los de muestra.
  }
  const seed = createSeed();
  save(seed);
  return seed;
}

function save(db) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(db));
  } catch (cause) {
    throw new ApiError(
      'El navegador no tiene más espacio para la demo. Reiniciala desde el aviso superior.',
      507,
      { cause },
    );
  }
}

function text(value, label, max = 200) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    fail(`Revisá ${label}.`);
  return value.trim();
}

function integer(value, label, min = 1) {
  if (!Number.isSafeInteger(value) || value < min || value > 100000000)
    fail(`Revisá ${label}.`);
  return value;
}

function choice(value, values) {
  if (!values.includes(value)) fail('Estado u opción inválida.');
  return value;
}

function date(value) {
  if (!parseDateInput(value)) fail('Ingresá una fecha válida.');
  return value;
}

function insert(db, table, values) {
  const row = { id: ++db.seq[table], ...values };
  db[table].push(row);
  return row;
}

function find(db, table, id, message) {
  return db[table].find((row) => row.id === Number(id)) || fail(message, 404);
}

function remove(db, table, id, message) {
  const row = find(db, table, id, message);
  db[table] = db[table].filter((item) => item !== row);
  return null;
}

const newestFirst = (rows) => [...rows].sort((a, b) => b.id - a.id);

// Se guarda un hash con sal: alguien puede escribir una contraseña que usa de verdad.
const toHex = (bytes) =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: new TextEncoder().encode(salt),
      iterations: 100000,
    },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

const publicUser = (user) =>
  user
    ? {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono,
        rol: user.rol,
      }
    : null;

const normalizeEmail = (value) =>
  String(value || '')
    .trim()
    .toLowerCase();

async function register(body) {
  const nombre = text(body.nombre, 'el nombre');
  const telefono = text(body.telefono, 'el teléfono', 50);
  const email = text(body.email, 'el email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    fail('Ingresá un email válido.');
  const { password } = body;
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128
  )
    fail('La contraseña debe tener entre 8 y 128 caracteres.');

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(password, salt);
  const db = load();
  if (db.usuarios.some((user) => user.email === email))
    fail('Ese email ya está registrado.', 409);
  const user = insert(db, 'usuarios', {
    nombre,
    telefono,
    email,
    rol: 'cliente',
    salt,
    hash,
  });
  db.sesion = user.id;
  save(db);
  return publicUser(user);
}

async function login(body) {
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  const found = load().usuarios.find((user) => user.email === email);
  const valid =
    email === DEMO_ADMIN.email
      ? password === DEMO_ADMIN.password
      : !!found?.hash &&
        (await hashPassword(password, found.salt)) === found.hash;
  if (!found || !valid) fail('Email o contraseña incorrectos.', 401);
  const db = load();
  db.sesion = found.id;
  save(db);
  return publicUser(found);
}

function productValues(db, body) {
  const nombre = text(body.nombre, 'el nombre');
  const precio = integer(body.precio, 'el precio', 0);
  const idCategoria = integer(body.idCategoria, 'la categoría');
  if (!db.categorias.some((category) => category.id === idCategoria))
    fail('Categoría inexistente.');
  if (
    typeof body.disponible !== 'boolean' ||
    typeof body.destacado !== 'boolean'
  )
    fail('Revisá la disponibilidad y los destacados.');
  return {
    nombre,
    descripcion: text(body.descripcion, 'la descripción', 2000),
    precio,
    idCategoria,
    disponible: body.disponible,
    destacado: body.destacado,
  };
}

function eventValues(body) {
  return {
    nombre: text(body.nombre, 'el nombre'),
    fecha: date(body.fecha),
    descripcion: text(body.descripcion, 'la descripción', 2000),
    estado: choice(body.estado, ['borrador', 'publicado', 'cancelado']),
  };
}

function categoryName(db, body, id) {
  const nombre = text(body.nombre, 'la categoría');
  if (db.categorias.some((c) => c.nombre === nombre && c.id !== Number(id)))
    fail('La categoría ya existe.', 409);
  return nombre;
}

function checkSede(db, nombre) {
  if (!db.sedes.some((sede) => sede.nombre === nombre))
    fail('Elegí una de nuestras sedes.');
  return nombre;
}

function sedeValues(db, body, id) {
  const nombre = text(body.nombre, 'el nombre de la sede');
  if (db.sedes.some((s) => s.nombre === nombre && s.id !== Number(id)))
    fail('Ya hay una sede con ese nombre.', 409);
  return { nombre, direccion: text(body.direccion, 'la dirección', 500) };
}

const configuration = (db) => ({ ...db.configuracion, sedes: db.sedes });

function createOrder(db, user, body) {
  const tipoEntrega = choice(body.tipoEntrega, ['retiro', 'delivery']);
  const delivery = tipoEntrega === 'delivery';
  const config = db.configuracion;
  if (delivery && (config.costoDelivery === null || !config.cobertura.trim()))
    fail('El delivery todavía no está configurado.');
  const direccion = delivery ? text(body.direccion, 'la dirección', 500) : '';
  const sede = delivery ? '' : checkSede(db, body.sede);
  if (
    !Array.isArray(body.items) ||
    !body.items.length ||
    body.items.length > 100
  )
    fail('El carrito está vacío o tiene demasiados artículos.');

  const seen = new Set();
  const items = body.items.map(({ idProducto, cantidad, precio }) => {
    integer(idProducto, 'el producto');
    integer(cantidad, 'la cantidad');
    if (cantidad > 99 || seen.has(idProducto))
      fail('Revisá las cantidades del carrito.');
    seen.add(idProducto);
    const product = db.productos.find((p) => p.id === idProducto);
    if (!product?.disponible || product.precio !== precio)
      fail(
        'Cambió el precio o la disponibilidad. Actualizá el carrito y confirmá nuevamente.',
        409,
      );
    return {
      idProducto,
      nombre: product.nombre,
      precio,
      cantidad,
      subtotal: precio * cantidad,
    };
  });
  const costoEntrega = delivery ? config.costoDelivery : 0;
  if (body.costoEntrega !== costoEntrega)
    fail(
      'Cambió el costo de entrega. Actualizá el carrito y confirmá nuevamente.',
      409,
    );
  const total = integer(
    items.reduce((sum, item) => sum + item.subtotal, costoEntrega),
    'el total',
    0,
  );
  const order = insert(db, 'pedidos', {
    idCliente: user.id,
    fechaHora: new Date().toISOString(),
    tipoEntrega,
    direccion,
    sede,
    costoEntrega,
    total,
    estado: 'pendiente',
  });
  order.items = items.map((item) => ({
    id: ++db.seq.detalles,
    idPedido: order.id,
    ...item,
  }));
  return order;
}

function reservationValues(
  db,
  body,
  { allowPast = false, currentSede } = {},
) {
  const cantidadPersonas = Number(body.cantidadPersonas);
  const idCliente = Number(body.idCliente);
  if (
    !parseDateInput(body.fecha) ||
    (!allowPast && body.fecha < toDateInput()) ||
    !isValidTime(body.hora) ||
    !Number.isSafeInteger(cantidadPersonas) ||
    cantidadPersonas < 1 ||
    !['pendiente', 'confirmada', 'cancelada'].includes(body.estado)
  )
    fail('Los datos de la reserva son inválidos o incompletos.');
  if (!db.usuarios.some((user) => user.id === idCliente))
    fail('Cliente inexistente.');
  return {
    fecha: body.fecha,
    hora: body.hora.slice(0, 5),
    cantidadPersonas,
    estado: body.estado,
    idCliente,
    // Una reserva existente conserva su sede aunque ya no esté en la lista.
    sede:
      currentSede !== undefined && body.sede === currentSede
        ? currentSede
        : checkSede(db, body.sede),
  };
}

function assertEditable({ fecha, hora, estado }) {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (
    estado === 'cancelada' ||
    `${fecha}T${hora}` < `${toDateInput(now)}T${time}`
  )
    fail('Solo podés modificar reservas futuras no canceladas.', 409);
}

function updateReservation(db, user, reservation, body) {
  let changes;
  if (user.rol === 'admin') {
    changes = body;
  } else {
    assertEditable(reservation);
    if (body.estado === 'cancelada') changes = { estado: 'cancelada' };
    else {
      assertEditable({ ...body, estado: 'pendiente' });
      changes = {
        fecha: body.fecha,
        hora: body.hora,
        cantidadPersonas: body.cantidadPersonas,
        sede: body.sede ?? reservation.sede,
        estado: 'pendiente',
      };
    }
  }
  return Object.assign(
    reservation,
    reservationValues(
      db,
      { ...reservation, ...changes },
      { allowPast: true, currentSede: reservation.sede },
    ),
  );
}

function handle(db, { method, resource, id, action, query, body, image }) {
  const user = db.usuarios.find((row) => row.id === db.sesion) || null;
  const admin = user?.rol === 'admin';
  const requireUser = () =>
    user || fail('Iniciá sesión para continuar.', 401);
  const requireAdmin = () => {
    requireUser();
    if (!admin) fail('No tenés permiso para esta operación.', 403);
  };
  const owns = (row) => admin || row.idCliente === user.id;

  switch (`${method} ${resource}${id ? '/:id' : ''}${action ? `/${action}` : ''}`) {
    case 'GET auth/:id':
      return publicUser(user);
    case 'POST auth/:id':
      requireUser();
      db.sesion = null;
      return null;

    case 'GET categorias':
      return [...db.categorias].sort((a, b) =>
        a.nombre.localeCompare(b.nombre),
      );
    case 'POST categorias':
      requireAdmin();
      return insert(db, 'categorias', { nombre: categoryName(db, body) });
    case 'PUT categorias/:id':
      requireAdmin();
      return Object.assign(
        find(db, 'categorias', id, 'Categoría no encontrada.'),
        { nombre: categoryName(db, body, id) },
      );
    case 'DELETE categorias/:id':
      requireAdmin();
      if (db.productos.some((p) => p.idCategoria === Number(id)))
        fail('La categoría tiene productos asociados.', 409);
      return remove(db, 'categorias', id, 'Categoría no encontrada.');

    case 'GET productos':
      return db.productos.map((product) => ({
        ...product,
        // Se resuelve al consultar: la URL cambia con cada publicación.
        imagen: product.imagen && dishUrl(product.imagen),
        categoria: db.categorias.find((c) => c.id === product.idCategoria)
          ?.nombre,
      }));
    case 'POST productos':
      requireAdmin();
      return insert(db, 'productos', {
        ...productValues(db, body),
        imagen: null,
      });
    case 'PUT productos/:id':
      requireAdmin();
      return Object.assign(
        find(db, 'productos', id, 'Producto no encontrado.'),
        productValues(db, body),
      );
    case 'POST productos/:id/imagen':
      requireAdmin();
      find(db, 'productos', id, 'Producto no encontrado.').imagen = image;
      return { imagen: image };

    case 'GET configuracion':
      return configuration(db);
    case 'PUT configuracion':
      requireAdmin();
      Object.assign(db.configuracion, {
        nombre: text(body.nombre, 'el nombre'),
        horarios: text(body.horarios, 'los horarios', 500),
        contacto: String(body.contacto || '').slice(0, 500),
        costoDelivery:
          body.costoDelivery === null
            ? null
            : integer(body.costoDelivery, 'el costo de entrega', 0),
        cobertura: String(body.cobertura || '')
          .trim()
          .slice(0, 500),
        happyHour: String(body.happyHour || '')
          .trim()
          .slice(0, 500),
      });
      return configuration(db);

    case 'POST sedes':
      requireAdmin();
      return insert(db, 'sedes', sedeValues(db, body));
    case 'PUT sedes/:id':
      requireAdmin();
      return Object.assign(
        find(db, 'sedes', id, 'Sede no encontrada.'),
        sedeValues(db, body, id),
      );
    case 'DELETE sedes/:id':
      requireAdmin();
      find(db, 'sedes', id, 'Sede no encontrada.');
      if (db.sedes.length === 1)
        fail('Tiene que quedar al menos una sede.', 409);
      return remove(db, 'sedes', id, 'Sede no encontrada.');

    case 'GET pedidos':
      requireUser();
      return newestFirst(db.pedidos.filter(owns));
    case 'POST pedidos':
      return createOrder(db, requireUser(), body);
    case 'GET pedidos/:id':
    case 'PUT pedidos/:id': {
      requireUser();
      const order = find(db, 'pedidos', id, 'Pedido no encontrado.');
      if (!owns(order)) fail('Pedido no encontrado.', 404);
      if (method === 'GET') return order;
      const estado = choice(
        body.estado,
        admin ? ['completado', 'cancelado'] : ['cancelado'],
      );
      if (order.estado !== 'pendiente') fail('El pedido ya finalizó.', 409);
      return Object.assign(order, { estado });
    }

    case 'GET eventos':
      return db.eventos
        .filter(
          (event) =>
            admin ||
            (event.estado === 'publicado' && event.fecha >= toDateInput()),
        )
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
    case 'POST eventos':
      requireAdmin();
      return insert(db, 'eventos', eventValues(body));
    case 'PUT eventos/:id':
      requireAdmin();
      return Object.assign(
        find(db, 'eventos', id, 'Evento no encontrado.'),
        eventValues(body),
      );
    case 'DELETE eventos/:id':
      requireAdmin();
      return remove(db, 'eventos', id, 'Evento no encontrado.');

    case 'GET fotos':
      if (admin) return newestFirst(db.fotos);
      if (query.get('propias') === '1') {
        requireUser();
        return newestFirst(db.fotos.filter(owns));
      }
      return newestFirst(db.fotos.filter((p) => p.estado === 'aprobada'));
    case 'POST fotos':
      requireUser();
      return insert(db, 'fotos', {
        idCliente: user.id,
        imagen: image,
        descripcion: text(body.descripcion, 'la descripción', 500),
        estado: 'pendiente',
      });
    case 'PUT fotos/:id':
      requireAdmin();
      return Object.assign(find(db, 'fotos', id, 'Foto no encontrada.'), {
        estado: choice(body.estado, ['aprobada', 'rechazada']),
      });
    case 'DELETE fotos/:id':
      requireAdmin();
      return remove(db, 'fotos', id, 'Foto no encontrada.');

    case 'GET reservas':
      requireUser();
      return db.reservas.filter(owns);
    case 'POST reservas':
      requireUser();
      return insert(
        db,
        'reservas',
        reservationValues(db, {
          ...body,
          idCliente: user.id,
          estado: 'pendiente',
        }),
      );
    case 'GET reservas/:id':
    case 'PUT reservas/:id':
    case 'DELETE reservas/:id': {
      requireUser();
      if (method === 'DELETE' && !admin)
        fail('Solo administración puede eliminar reservas.', 403);
      const missing = 'La reserva no fue encontrada.';
      const reservation = find(db, 'reservas', id, missing);
      if (!owns(reservation)) fail(missing, 404);
      if (method === 'GET') return reservation;
      if (method === 'DELETE') return remove(db, 'reservas', id, missing);
      return updateReservation(db, user, reservation, body);
    }

    default:
      return fail('Recurso no encontrado.', 404);
  }
}

export async function demoRequest(path, { method = 'GET', body, signal } = {}) {
  const [route, search] = path.replace(/^\/+/, '').split('?');
  const [resource, id, action] = route.split('/').map(decodeURIComponent);
  let result;

  if (route === 'auth/registro' && method === 'POST') {
    result = await register(body);
  } else if (route === 'auth/login' && method === 'POST') {
    result = await login(body);
  } else {
    const form = body instanceof FormData;
    const image = form ? await readImage(body.get('imagen')) : undefined;
    const db = load();
    result = handle(db, {
      method,
      resource,
      id,
      action,
      image,
      query: new URLSearchParams(search),
      body: form ? Object.fromEntries(body) : body || {},
    });
    if (method !== 'GET') save(db);
  }

  signal?.throwIfAborted();
  // Copia: la interfaz nunca comparte objetos con los datos guardados.
  return structuredClone(result);
}
