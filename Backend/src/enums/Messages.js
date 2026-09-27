// src/enums/Messages.js
const Messages = Object.freeze({
  // Genéricos
  INVALID_DATA: 'Los datos proporcionados son inválidos.',
  INTERNAL_SERVER_ERROR: 'Ha ocurrido un error interno en el servidor.',
  RESOURCE_NOT_FOUND: 'El recurso solicitado no fue encontrado.',

  // Usuario / Cliente
  USER_NOT_FOUND: 'El usuario no fue encontrado.',
  CLIENTE_NOT_FOUND: 'El cliente no fue encontrado.',

  // Reserva
  RESERVA_NOT_FOUND: 'La reserva no fue encontrada.',
  RESERVA_INVALID_DATA: 'Los datos de la reserva son inválidos o incompletos.',
  RESERVA_CREATED: 'Reserva creada exitosamente.',
  RESERVA_UPDATED: 'Reserva actualizada exitosamente.',
  RESERVA_DELETED: 'Reserva eliminada exitosamente.',

  // Producto
  PRODUCTO_NOT_FOUND: 'El producto no fue encontrado.',

  // Pedido
  PEDIDO_NOT_FOUND: 'El pedido no fue encontrado.',

  // Evento
  EVENTO_NOT_FOUND: 'El evento no fue encontrado.',
});

export default Messages;
