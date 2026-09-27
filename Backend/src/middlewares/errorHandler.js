// src/middlewares/errorHandler.js
import AppError from '../exceptions/AppError.js';
import ApiResponse from '../responses/ApiResponse.js';
import Messages from '../enums/Messages.js';

// Middleware centralizado de manejo de errores. Debe registrarse al final de la cadena de Express.
const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.statusCode);
  }

  console.error(err);
  return ApiResponse.error(res, Messages.INTERNAL_SERVER_ERROR, 500);
};

export default errorHandler;
