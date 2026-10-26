import { apiRequest } from './apiClient.js';

const RESOURCE = 'reservas';

function reservaPath(id) {
  return `${RESOURCE}/${encodeURIComponent(String(id))}`;
}

export function getReservas({ signal } = {}) {
  return apiRequest(RESOURCE, { signal });
}

export function getReserva(id, { signal } = {}) {
  return apiRequest(reservaPath(id), { signal });
}

export function createReserva(values, { signal } = {}) {
  return apiRequest(RESOURCE, { method: 'POST', body: values, signal });
}

export function updateReserva(id, values, { signal } = {}) {
  return apiRequest(reservaPath(id), { method: 'PUT', body: values, signal });
}

export function deleteReserva(id, { signal } = {}) {
  return apiRequest(reservaPath(id), { method: 'DELETE', signal });
}
