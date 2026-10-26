// src/services/reservaService.js
import reservaRepository from '../repositories/reservaRepository.js';
import { NotFoundError, BadRequestError } from '../exceptions/AppError.js';
import Messages from '../enums/Messages.js';

const validarDatosReserva = ({ fecha, hora, cantidadPersonas, idCliente }) => {
  if (!fecha || !hora || !cantidadPersonas || !idCliente) {
    throw new BadRequestError(Messages.RESERVA_INVALID_DATA);
  }
};

const obtenerTodas = () => {
  return reservaRepository.findAll();
};

const obtenerPorId = (id) => {
  const reserva = reservaRepository.findById(id);
  if (!reserva) {
    throw new NotFoundError(Messages.RESERVA_NOT_FOUND);
  }
  return reserva;
};

const crear = (datosReserva) => {
  validarDatosReserva(datosReserva);
  const estado = datosReserva.estado || 'pendiente';
  return reservaRepository.create({ ...datosReserva, estado });
};

const actualizar = (id, datosActualizados) => {
  obtenerPorId(id);
  return reservaRepository.update(id, datosActualizados);
};

const eliminar = (id) => {
  obtenerPorId(id);
  return reservaRepository.remove(id);
};

export default { obtenerTodas, obtenerPorId, crear, actualizar, eliminar };
