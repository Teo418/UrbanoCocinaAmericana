import AppError from '../exceptions/AppError.js';
export function fail(message, status = 400) {
  throw new AppError(message, status);
}
export function text(value, label, max = 200) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    fail(`Revisá ${label}.`);
  return value.trim();
}
export function integer(value, label, min = 1) {
  if (!Number.isSafeInteger(value) || value < min || value > 100000000)
    fail(`Revisá ${label}.`);
  return value;
}
export function date(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    fail('Ingresá una fecha válida.');
  return value;
}
export function choice(value, values) {
  if (!values.includes(value)) fail('Estado u opción inválida.');
  return value;
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
