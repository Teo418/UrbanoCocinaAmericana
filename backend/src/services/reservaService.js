// src/services/reservaService.js
import { one } from '../repositories/siteRepository.js';
import reservaRepository from '../repositories/reservaRepository.js';
import { NotFoundError, BadRequestError } from '../exceptions/AppError.js';
import { checkSede } from './sedeService.js';
import Messages from '../enums/Messages.js';

const camposEditables = [
  'fecha',
  'hora',
  'cantidadPersonas',
  'idCliente',
  'estado',
  'sede',
];
const estados = ['pendiente', 'confirmada', 'cancelada'];

const camposPermitidos = (datos) => {
  if (
    !datos ||
    typeof datos !== 'object' ||
    Array.isArray(datos) ||
    Object.hasOwn(datos, 'id')
  ) {
    throw new BadRequestError(Messages.RESERVA_INVALID_DATA);
  }
  return Object.fromEntries(
    camposEditables
      .filter((campo) => Object.hasOwn(datos, campo))
      .map((campo) => [campo, datos[campo]]),
  );
};

const enteroPositivo = (valor) => {
  if (
    typeof valor !== 'number' &&
    !(typeof valor === 'string' && /^\d+$/.test(valor.trim()))
  )
    return null;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
};

const validarDatosReserva = (datos, { permitirPasado = false, sedeActual } = {}) => {
  const { fecha, hora, estado } = datos;
  const cantidadPersonas = enteroPositivo(datos.cantidadPersonas);
  const idCliente = enteroPositivo(datos.idCliente);
  const fechaValida =
    typeof fecha === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
    !Number.isNaN(Date.parse(`${fecha}T00:00:00Z`)) &&
    new Date(`${fecha}T00:00:00Z`).toISOString().slice(0, 10) === fecha;
  const horaValida =
    typeof hora === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(hora);
  const hoy = new Date();
  const fechaHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  if (
    !fechaValida ||
    (!permitirPasado && fecha < fechaHoy) ||
    !horaValida ||
    !cantidadPersonas ||
    !idCliente ||
    !estados.includes(estado)
  ) {
    throw new BadRequestError(Messages.RESERVA_INVALID_DATA);
  }
  if (!one('SELECT id FROM usuarios WHERE id=?', idCliente))
    throw new BadRequestError('Cliente inexistente.');
  // Una reserva existente conserva su sede aunque ya no esté en la lista.
  const sede =
    sedeActual !== undefined && datos.sede === sedeActual
      ? sedeActual
      : checkSede(datos.sede);
  return {
    fecha,
    hora: hora.slice(0, 5),
    cantidadPersonas,
    idCliente,
    estado,
    sede,
  };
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
  const datos = { estado: 'pendiente', ...camposPermitidos(datosReserva) };
  return reservaRepository.create(validarDatosReserva(datos));
};

const actualizar = (id, datosActualizados) => {
  const actual = obtenerPorId(id);
  const datos = { ...actual, ...camposPermitidos(datosActualizados) };
  return reservaRepository.update(
    id,
    validarDatosReserva(datos, {
      permitirPasado: true,
      sedeActual: actual.sede,
    }),
  );
};

const eliminar = (id) => {
  obtenerPorId(id);
  return reservaRepository.remove(id);
};

export default { obtenerTodas, obtenerPorId, crear, actualizar, eliminar };
