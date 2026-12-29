const CONNECTION_ERROR =
  'No pudimos conectar con el servidor. Revisá tu conexión y volvé a intentar.';
const INVALID_RESPONSE =
  'El servidor devolvió una respuesta inválida. Volvé a intentar.';

export class ApiError extends Error {
  constructor(message, status = 0, options) {
    super(message, options);
    this.name = 'ApiError';
    this.status = status;
  }
}

function httpErrorMessage(status) {
  return `No se pudo completar la solicitud (HTTP ${status}). Volvé a intentar.`;
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  if (import.meta.env.VITE_DEMO_MODE === 'true') {
    const { demoRequest } = await import('../demo/demoApi.js');
    return demoRequest(path, { method, body, signal });
  }

  const baseUrl = (import.meta.env.VITE_API_URL?.trim() || '/api').replace(
    /\/+$/,
    '',
  );
  const url = `${baseUrl}/${path.replace(/^\/+/, '')}`;
  const options = {
    method,
    credentials: 'include',
    signal,
    headers: { Accept: 'application/json' },
  };

  if (body !== undefined) {
    if (body instanceof FormData) options.body = body;
    else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) throw error;
    throw new ApiError(CONNECTION_ERROR, 0, { cause: error });
  }

  if (response.status === 204) return null;

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) throw error;
    throw new ApiError(
      response.ok ? INVALID_RESPONSE : httpErrorMessage(response.status),
      response.status,
      { cause: error },
    );
  }

  if (!response.ok || payload?.success === false) {
    const message =
      typeof payload?.message === 'string' && payload.message.trim()
        ? payload.message
        : httpErrorMessage(response.status);
    throw new ApiError(message, response.status);
  }

  if (payload?.success !== true || !Object.hasOwn(payload, 'data')) {
    throw new ApiError(INVALID_RESPONSE, response.status);
  }

  return payload.data;
}
