import { Router } from 'express';
import service from '../services/reservaService.js';
import { requireUser } from '../services/authService.js';
import { fail } from '../utils/validation.js';
import { one } from '../repositories/siteRepository.js';
import ApiResponse from '../responses/ApiResponse.js';
const router = Router();
router.use(requireUser);
const route = (fn) => (req, res, next) => {
  try {
    ApiResponse.success(res, fn(req), req.method === 'POST' ? 201 : 200);
  } catch (e) {
    next(e);
  }
};
function owned(req) {
  const r = service.obtenerPorId(req.params.id);
  if (
    req.user.rol !== 'admin' &&
    (r.idCliente !== req.user.id ||
      !one('SELECT vinculada FROM reservas WHERE id=?', r.id)?.vinculada)
  )
    fail('Reserva no encontrada.', 404);
  return r;
}
function editable(r) {
  if (
    r.estado === 'cancelada' ||
    `${r.fecha}T${r.hora}` <
      new Date().toLocaleString('sv-SE').replace(' ', 'T').slice(0, 16)
  )
    fail('Solo podés modificar reservas futuras no canceladas.', 409);
}
router.get(
  '/',
  route((req) =>
    service
      .obtenerTodas()
      .filter(
        (r) =>
          req.user.rol === 'admin' ||
          (r.idCliente === req.user.id &&
            one('SELECT vinculada FROM reservas WHERE id=?', r.id)?.vinculada),
      ),
  ),
);
router.get('/:id', route(owned));
router.post(
  '/',
  route((req) =>
    service.crear({ ...req.body, idCliente: req.user.id, estado: 'pendiente' }),
  ),
);
router.put(
  '/:id',
  route((req) => {
    const r = owned(req);
    if (req.user.rol === 'admin') return service.actualizar(r.id, req.body);
    editable(r);
    if (req.body.estado !== 'cancelada')
      editable({
        fecha: req.body.fecha,
        hora: req.body.hora,
        estado: 'pendiente',
      });
    if (req.body.estado === 'cancelada')
      return service.actualizar(r.id, { estado: 'cancelada' });
    return service.actualizar(r.id, {
      fecha: req.body.fecha,
      hora: req.body.hora,
      cantidadPersonas: req.body.cantidadPersonas,
      sede: req.body.sede ?? r.sede,
      estado: 'pendiente',
      idCliente: req.user.id,
    });
  }),
);
router.delete(
  '/:id',
  route((req) => {
    if (req.user.rol !== 'admin')
      fail('Solo administración puede eliminar reservas.', 403);
    owned(req);
    service.eliminar(req.params.id);
    return null;
  }),
);
export default router;
