// src/controllers/reservaController.js
import reservaService from '../services/reservaService.js';
import ApiResponse from '../responses/ApiResponse.js';

const getAll = (req, res, next) => {
  try {
    const reservas = reservaService.obtenerTodas();
    return ApiResponse.success(res, reservas);
  } catch (error) {
    return next(error);
  }
};

const getById = (req, res, next) => {
  try {
    const reserva = reservaService.obtenerPorId(req.params.id);
    return ApiResponse.success(res, reserva);
  } catch (error) {
    return next(error);
  }
};

const create = (req, res, next) => {
  try {
    const nuevaReserva = reservaService.crear(req.body);
    return ApiResponse.success(res, nuevaReserva, 201);
  } catch (error) {
    return next(error);
  }
};

const update = (req, res, next) => {
  try {
    const reservaActualizada = reservaService.actualizar(req.params.id, req.body);
    return ApiResponse.success(res, reservaActualizada);
  } catch (error) {
    return next(error);
  }
};

const remove = (req, res, next) => {
  try {
    reservaService.eliminar(req.params.id);
    return ApiResponse.success(res, null);
  } catch (error) {
    return next(error);
  }
};

export default { getAll, getById, create, update, remove };
