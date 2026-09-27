// src/responses/ApiResponse.js

// Estandariza las respuestas HTTP de éxito y error de toda la API.
class ApiResponse {
  static success(res, data = {}, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      data,
    });
  }

  static error(res, message, statusCode = 500) {
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
}

export default ApiResponse;
