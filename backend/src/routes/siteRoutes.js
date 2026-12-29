import { Router } from 'express';
import { all, one, run } from '../repositories/siteRepository.js';
import {
  hashPassword,
  checkPassword,
  publicUser,
  newSession,
  requireUser,
  requireAdmin,
} from '../services/authService.js';
import { createOrder, getOrder } from '../services/orderService.js';
import { listSedes } from '../services/sedeService.js';
import {
  fail,
  text,
  integer,
  choice,
  date,
  today,
} from '../utils/validation.js';
import ApiResponse from '../responses/ApiResponse.js';
import {
  upload,
  saveImage,
  deleteImage,
  imageResponse,
} from '../services/imageService.js';
const router = Router();
const route = (fn) => (req, res, next) => {
  try {
    fn(req, res);
  } catch (e) {
    next(e);
  }
};
const ok = (res, data, status = 200) => ApiResponse.success(res, data, status);
router.get(
  '/auth/me',
  route((req, res) => ok(res, req.user)),
);
router.post(
  '/auth/registro',
  route((req, res) => {
    const b = req.body,
      nombre = text(b.nombre, 'el nombre'),
      telefono = text(b.telefono, 'el teléfono', 50),
      email = text(b.email, 'el email').toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      fail('Ingresá un email válido.');
    if (
      typeof b.password !== 'string' ||
      b.password.length < 8 ||
      b.password.length > 128
    )
      fail('La contraseña debe tener entre 8 y 128 caracteres.');
    if (one('SELECT id FROM usuarios WHERE email=?', email))
      fail('Ese email ya está registrado.', 409);
    const id = Number(
      run(
        "INSERT INTO usuarios(nombre,telefono,email,password,rol) VALUES(?,?,?,?,'cliente')",
        nombre,
        telefono,
        email,
        hashPassword(b.password),
      ).lastInsertRowid,
    );
    const user = one('SELECT * FROM usuarios WHERE id=?', id);
    newSession(user, res);
    ok(res, publicUser(user), 201);
  }),
);
// Limitar intentos de acceso por dirección; no se conservan contraseñas en memoria.
const attempts = new Map();
router.post(
  '/auth/login',
  route((req, res) => {
    const now = Date.now();
    for (const [key, value] of attempts)
      if (value.until < now) attempts.delete(key);
    const entry = attempts.get(req.ip) || { count: 0, until: now + 600000 };
    if (entry.count >= 20)
      fail('Demasiados intentos. Volvé a intentar en diez minutos.', 429);
    entry.count++;
    attempts.set(req.ip, entry);
    const u = one(
      'SELECT * FROM usuarios WHERE email=?',
      String(req.body.email || '')
        .trim()
        .toLowerCase(),
    );
    if (
      typeof req.body.password !== 'string' ||
      req.body.password.length > 128 ||
      !u ||
      !checkPassword(req.body.password, u.password)
    )
      fail('Email o contraseña incorrectos.', 401);
    attempts.delete(req.ip);
    newSession(u, res);
    ok(res, publicUser(u));
  }),
);
router.post(
  '/auth/logout',
  requireUser,
  route((req, res) => {
    run('DELETE FROM sesiones WHERE token=?', req.sessionToken);
    res.clearCookie('urbano_session', { path: '/' });
    ok(res, null);
  }),
);
router.get(
  '/categorias',
  route((req, res) => ok(res, all('SELECT * FROM categorias ORDER BY nombre'))),
);
router.post(
  '/categorias',
  requireAdmin,
  route((req, res) => {
    const nombre = text(req.body.nombre, 'la categoría');
    if (one('SELECT id FROM categorias WHERE nombre=?', nombre))
      fail('La categoría ya existe.', 409);
    ok(
      res,
      one('INSERT INTO categorias(nombre) VALUES(?) RETURNING *', nombre),
      201,
    );
  }),
);
router.put(
  '/categorias/:id',
  requireAdmin,
  route((req, res) => {
    const nombre = text(req.body.nombre, 'la categoría');
    if (
      one(
        'SELECT id FROM categorias WHERE nombre=? AND id<>?',
        nombre,
        req.params.id,
      )
    )
      fail('La categoría ya existe.', 409);
    const row = one(
      'UPDATE categorias SET nombre=? WHERE id=? RETURNING *',
      nombre,
      req.params.id,
    );
    if (!row) fail('Categoría no encontrada.', 404);
    ok(res, row);
  }),
);
router.delete(
  '/categorias/:id',
  requireAdmin,
  route((req, res) => {
    if (one('SELECT id FROM productos WHERE idCategoria=?', req.params.id))
      fail('La categoría tiene productos asociados.', 409);
    if (!run('DELETE FROM categorias WHERE id=?', req.params.id).changes)
      fail('Categoría no encontrada.', 404);
    ok(res, null);
  }),
);
router.get(
  '/productos',
  route((req, res) =>
    ok(
      res,
      all(
        'SELECT p.*, c.nombre AS categoria FROM productos p JOIN categorias c ON c.id=p.idCategoria ORDER BY p.id',
      ).map((p) => ({
        ...p,
        disponible: !!p.disponible,
        destacado: !!p.destacado,
        urlImagen: p.imagen ? `/api/imagenes/${p.imagen}` : null,
      })),
    ),
  ),
);
function productValues(b) {
  const name = text(b.nombre, 'el nombre'),
    price = integer(b.precio, 'el precio', 0),
    category = integer(b.idCategoria, 'la categoría');
  if (!one('SELECT id FROM categorias WHERE id=?', category))
    fail('Categoría inexistente.');
  if (typeof b.disponible !== 'boolean' || typeof b.destacado !== 'boolean')
    fail('Revisá la disponibilidad y los destacados.');
  return [
    name,
    text(b.descripcion, 'la descripción', 2000),
    price,
    category,
    +b.disponible,
    +b.destacado,
  ];
}
router.post(
  '/productos',
  requireAdmin,
  route((req, res) =>
    ok(
      res,
      one(
        'INSERT INTO productos(nombre,descripcion,precio,idCategoria,disponible,destacado) VALUES(?,?,?,?,?,?) RETURNING *',
        ...productValues(req.body),
      ),
      201,
    ),
  ),
);
router.put(
  '/productos/:id',
  requireAdmin,
  route((req, res) => {
    const row = one(
      'UPDATE productos SET nombre=?,descripcion=?,precio=?,idCategoria=?,disponible=?,destacado=? WHERE id=? RETURNING *',
      ...productValues(req.body),
      req.params.id,
    );
    if (!row) fail('Producto no encontrado.', 404);
    ok(res, row);
  }),
);
router.post(
  '/productos/:id/imagen',
  requireAdmin,
  upload,
  route((req, res) => {
    const p = one('SELECT * FROM productos WHERE id=?', req.params.id);
    if (!p) fail('Producto no encontrado.', 404);
    const file = saveImage(req.file);
    run('UPDATE productos SET imagen=? WHERE id=?', file, p.id);
    deleteImage(p.imagen);
    ok(res, { imagen: file });
  }),
);
const configuracion = () => ({
  ...one('SELECT * FROM configuracion'),
  sedes: listSedes(),
});
router.get(
  '/configuracion',
  route((req, res) => ok(res, configuracion())),
);
router.put(
  '/configuracion',
  requireAdmin,
  route((req, res) => {
    const b = req.body;
    const fee =
      b.costoDelivery === null
        ? null
        : integer(b.costoDelivery, 'el costo de entrega', 0);
    run(
      'UPDATE configuracion SET nombre=?,horarios=?,contacto=?,costoDelivery=?,cobertura=?,happyHour=? WHERE id=1',
      text(b.nombre, 'el nombre'),
      text(b.horarios, 'los horarios', 500),
      String(b.contacto || '').slice(0, 500),
      fee,
      String(b.cobertura || '')
        .trim()
        .slice(0, 500),
      String(b.happyHour || '')
        .trim()
        .slice(0, 500),
    );
    ok(res, configuracion());
  }),
);
function sedeValues(b, id = 0) {
  const nombre = text(b.nombre, 'el nombre de la sede');
  if (one('SELECT id FROM sedes WHERE nombre=? AND id<>?', nombre, id))
    fail('Ya hay una sede con ese nombre.', 409);
  return [nombre, text(b.direccion, 'la dirección', 500)];
}
router.post(
  '/sedes',
  requireAdmin,
  route((req, res) =>
    ok(
      res,
      one(
        'INSERT INTO sedes(nombre,direccion) VALUES(?,?) RETURNING *',
        ...sedeValues(req.body),
      ),
      201,
    ),
  ),
);
router.put(
  '/sedes/:id',
  requireAdmin,
  route((req, res) => {
    const row = one(
      'UPDATE sedes SET nombre=?,direccion=? WHERE id=? RETURNING *',
      ...sedeValues(req.body, req.params.id),
      req.params.id,
    );
    if (!row) fail('Sede no encontrada.', 404);
    ok(res, row);
  }),
);
router.delete(
  '/sedes/:id',
  requireAdmin,
  route((req, res) => {
    if (!one('SELECT id FROM sedes WHERE id=?', req.params.id))
      fail('Sede no encontrada.', 404);
    if (listSedes().length === 1)
      fail('Tiene que quedar al menos una sede.', 409);
    run('DELETE FROM sedes WHERE id=?', req.params.id);
    ok(res, null);
  }),
);
router.get(
  '/pedidos',
  requireUser,
  route((req, res) =>
    ok(
      res,
      all(
        `SELECT * FROM pedidos ${req.user.rol === 'admin' ? '' : 'WHERE idCliente=?'} ORDER BY id DESC`,
        ...(req.user.rol === 'admin' ? [] : [req.user.id]),
      ),
    ),
  ),
);
router.post(
  '/pedidos',
  requireUser,
  route((req, res) => ok(res, createOrder(req.user, req.body), 201)),
);
router.get(
  '/pedidos/:id',
  requireUser,
  route((req, res) => ok(res, getOrder(req.params.id, req.user))),
);
router.put(
  '/pedidos/:id',
  requireUser,
  route((req, res) => {
    const p = getOrder(req.params.id, req.user);
    const state = choice(
      req.body.estado,
      req.user.rol === 'admin' ? ['completado', 'cancelado'] : ['cancelado'],
    );
    if (p.estado !== 'pendiente') fail('El pedido ya finalizó.', 409);
    run('UPDATE pedidos SET estado=? WHERE id=?', state, p.id);
    ok(res, getOrder(p.id, req.user));
  }),
);
router.get(
  '/eventos',
  route((req, res) =>
    ok(
      res,
      req.user?.rol === 'admin'
        ? all('SELECT * FROM eventos ORDER BY fecha')
        : all(
            "SELECT * FROM eventos WHERE estado='publicado' AND fecha>=? ORDER BY fecha",
            today(),
          ),
    ),
  ),
);
function eventValues(b) {
  return [
    text(b.nombre, 'el nombre'),
    date(b.fecha),
    text(b.descripcion, 'la descripción', 2000),
    choice(b.estado, ['borrador', 'publicado', 'cancelado']),
  ];
}
router.post(
  '/eventos',
  requireAdmin,
  route((req, res) =>
    ok(
      res,
      one(
        'INSERT INTO eventos(nombre,fecha,descripcion,estado) VALUES(?,?,?,?) RETURNING *',
        ...eventValues(req.body),
      ),
      201,
    ),
  ),
);
router.put(
  '/eventos/:id',
  requireAdmin,
  route((req, res) => {
    const row = one(
      'UPDATE eventos SET nombre=?,fecha=?,descripcion=?,estado=? WHERE id=? RETURNING *',
      ...eventValues(req.body),
      req.params.id,
    );
    if (!row) fail('Evento no encontrado.', 404);
    ok(res, row);
  }),
);
router.delete(
  '/eventos/:id',
  requireAdmin,
  route((req, res) => {
    if (!run('DELETE FROM eventos WHERE id=?', req.params.id).changes)
      fail('Evento no encontrado.', 404);
    ok(res, null);
  }),
);
router.get(
  '/fotos',
  route((req, res) =>
    ok(
      res,
      req.user?.rol === 'admin'
        ? all('SELECT * FROM fotos ORDER BY id DESC')
        : req.query.propias === '1'
          ? req.user
            ? all(
                'SELECT * FROM fotos WHERE idCliente=? ORDER BY id DESC',
                req.user.id,
              )
            : fail('Iniciá sesión.', 401)
          : all("SELECT * FROM fotos WHERE estado='aprobada' ORDER BY id DESC"),
    ),
  ),
);
router.post(
  '/fotos',
  requireUser,
  upload,
  route((req, res) => {
    const description = text(req.body.descripcion, 'la descripción', 500);
    const image = saveImage(req.file);
    ok(
      res,
      one(
        'INSERT INTO fotos(idCliente,imagen,descripcion) VALUES(?,?,?) RETURNING *',
        req.user.id,
        image,
        description,
      ),
      201,
    );
  }),
);
router.put(
  '/fotos/:id',
  requireAdmin,
  route((req, res) => {
    const row = one(
      'UPDATE fotos SET estado=? WHERE id=? RETURNING *',
      choice(req.body.estado, ['aprobada', 'rechazada']),
      req.params.id,
    );
    if (!row) fail('Foto no encontrada.', 404);
    ok(res, row);
  }),
);
router.delete(
  '/fotos/:id',
  requireAdmin,
  route((req, res) => {
    const row = one('DELETE FROM fotos WHERE id=? RETURNING *', req.params.id);
    if (!row) fail('Foto no encontrada.', 404);
    deleteImage(row.imagen);
    ok(res, null);
  }),
);
router.get('/imagenes/:file', route(imageResponse));
export default router;
