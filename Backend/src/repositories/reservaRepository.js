// src/repositories/reservaRepository.js
import Reserva from '../models/Reserva.js';

// Persistencia temporal en memoria. Se reemplazará por una base de datos real más adelante.
let reservas = [];
let nextId = 1;

const findAll = () => {
  return reservas;
};

const findById = (id) => {
  return reservas.find((reserva) => reserva.id === Number(id)) || null;
};

const create = ({ fecha, hora, cantidadPersonas, estado, idCliente }) => {
  const nuevaReserva = new Reserva(nextId++, fecha, hora, cantidadPersonas, estado, idCliente);
  reservas.push(nuevaReserva);
  return nuevaReserva;
};

const update = (id, datosActualizados) => {
  const reserva = findById(id);
  if (!reserva) return null;

  Object.assign(reserva, datosActualizados);
  return reserva;
};

const remove = (id) => {
  const reserva = findById(id);
  if (!reserva) return null;

  reservas = reservas.filter((r) => r.id !== Number(id));
  return reserva;
};

export default { findAll, findById, create, update, remove };
