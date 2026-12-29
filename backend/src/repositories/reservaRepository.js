import Reserva from '../models/Reserva.js';
import { getDatabase } from '../database/connection.js';

const columns = 'id, fecha, hora, cantidadPersonas, estado, idCliente, sede';

function toReserva(row) {
  return row ? new Reserva(row.id, row.fecha, row.hora, row.cantidadPersonas, row.estado, row.idCliente, row.sede) : null;
}

function normalizeId(id) {
  const number = Number(id);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

// La conexión puede reemplazarse en las pruebas sin abrir la base de desarrollo.
export function createReservaRepository(getConnection = getDatabase) {
  const findAll = () => getConnection()
    .prepare(`SELECT ${columns} FROM reservas ORDER BY id`)
    .all()
    .map(toReserva);

  const findById = (id) => {
    const number = normalizeId(id);
    if (number === null) return null;
    return toReserva(getConnection().prepare(`SELECT ${columns} FROM reservas WHERE id = ?`).get(number));
  };

  const create = ({ fecha, hora, cantidadPersonas, estado = 'pendiente', idCliente, sede = '' }) => {
    const row = getConnection().prepare(`
      INSERT INTO reservas (fecha, hora, cantidadPersonas, estado, idCliente, sede)
      VALUES (?, ?, ?, ?, ?, ?) RETURNING ${columns}
    `).get(fecha, hora, cantidadPersonas, estado, idCliente, sede);
    return toReserva(row);
  };

  const update = (id, datosActualizados) => {
    const current = findById(id);
    if (!current) return null;
    const { fecha, hora, cantidadPersonas, estado, idCliente, sede } = { ...current, ...datosActualizados };
    const row = getConnection().prepare(`
      UPDATE reservas SET fecha = ?, hora = ?, cantidadPersonas = ?, estado = ?, idCliente = ?, sede = ?
      WHERE id = ? RETURNING ${columns}
    `).get(fecha, hora, cantidadPersonas, estado, idCliente, sede, current.id);
    return toReserva(row);
  };

  const remove = (id) => {
    const number = normalizeId(id);
    if (number === null) return null;
    return toReserva(getConnection().prepare(`DELETE FROM reservas WHERE id = ? RETURNING ${columns}`).get(number));
  };

  return { findAll, findById, create, update, remove };
}

export default createReservaRepository();
