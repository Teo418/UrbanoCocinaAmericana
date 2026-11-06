// src/middlewares/errorHandler.js
import AppError from '../exceptions/AppError.js';
import ApiResponse from '../responses/ApiResponse.js';
import Messages from '../enums/Messages.js';

// Middleware centralizado de manejo de errores. Debe registrarse al final de la cadena de Express.
const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError || err.isOperational) {
    return ApiResponse.error(res, err.message, err.statusCode);
  }

  if (err.type === 'entity.parse.failed')
    return ApiResponse.error(res, 'JSON inválido.', 400);
  console.error(err);
  return ApiResponse.error(res, Messages.INTERNAL_SERVER_ERROR, 500);
};

export default errorHandler;
