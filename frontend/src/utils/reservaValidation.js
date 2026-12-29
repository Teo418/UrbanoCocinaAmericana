import { isValidTime, parseDateInput, toDateInput } from './dates.js';
import { reservaStates } from './content.js';

function isPositiveInteger(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) return false;
  return Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

export function validateReserva(values = {}, { allowPast = false } = {}) {
  const errors = {};

  if (!values.sede) {
    errors.sede = 'Elegí a qué sede vas.';
  }

  if (!values.fecha) {
    errors.fecha = 'Elegí una fecha.';
  } else if (!parseDateInput(values.fecha)) {
    errors.fecha = 'Ingresá una fecha válida.';
  } else if (!allowPast && values.fecha < toDateInput()) {
    errors.fecha = 'La fecha no puede ser anterior a hoy.';
  }

  if (!isValidTime(values.hora)) {
    errors.hora = 'Ingresá una hora válida en formato HH:mm.';
  }

  if (!isPositiveInteger(values.cantidadPersonas)) {
    errors.cantidadPersonas = 'Ingresá una cantidad de personas entera y mayor que cero.';
  }

  if (!isPositiveInteger(values.idCliente)) {
    errors.idCliente = 'Ingresá un número de cliente entero y mayor que cero.';
  }

  if (Object.hasOwn(values, 'estado') && !reservaStates.some((state) => state.value === values.estado)) {
    errors.estado = 'Elegí un estado válido para la reserva.';
  }

  return errors;
}

// Usar después de validar. Sólo se envían campos editables del formulario.
export function toReservaPayload(values) {
  return {
    sede: values.sede,
    fecha: values.fecha,
    hora: values.hora.slice(0, 5),
    cantidadPersonas: Number(values.cantidadPersonas),
    idCliente: Number(values.idCliente),
    ...(Object.hasOwn(values, 'estado') && { estado: values.estado }),
  };
}
