import { apiRequest } from './apiClient.js';
import { demoImageUrl, isDemo } from '../demo/mode.js';
export const listProducts = async (options) =>
  (await apiRequest('productos', options)).map((p) => ({
    ...p,
    urlImagen: p.imagen ? imageUrl(p.imagen) : null,
  }));
export const listCategories = (options) => apiRequest('categorias', options);
export const getConfig = (options) => apiRequest('configuracion', options);
export const listEvents = (options) => apiRequest('eventos', options);
export const listPhotos = (options) => apiRequest('fotos', options);
export const myPhotos = (options) => apiRequest('fotos?propias=1', options);
export const listOrders = (options) => apiRequest('pedidos', options);
export const currentUser = (options) => apiRequest('auth/me', options);
export const login = (body) =>
  apiRequest('auth/login', { method: 'POST', body });
export const register = (body) =>
  apiRequest('auth/registro', { method: 'POST', body });
export const logout = () => apiRequest('auth/logout', { method: 'POST' });
export const saveResource = (resource, body, id) =>
  apiRequest(`${resource}${id ? `/${id}` : ''}`, {
    method: id || resource === 'configuracion' ? 'PUT' : 'POST',
    body,
  });
export const removeResource = (resource, id) =>
  apiRequest(`${resource}/${id}`, { method: 'DELETE' });
export const getOrder = (id) => apiRequest(`pedidos/${id}`);
export function uploadImage(resource, file, descripcion) {
  const body = new FormData();
  body.append('imagen', file);
  if (descripcion) body.append('descripcion', descripcion);
  return apiRequest(resource, { method: 'POST', body });
}
export function imageUrl(name) {
  if (isDemo()) return demoImageUrl(name);
  return `${(import.meta.env.VITE_API_URL?.trim() || '/api').replace(/\/+$/, '')}/imagenes/${name}`;
}
