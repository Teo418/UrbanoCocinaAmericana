import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from 'node:crypto';
import { one, run } from '../repositories/siteRepository.js';
import AppError from '../exceptions/AppError.js';
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(
    Buffer.from(hash, 'hex'),
    scryptSync(password, salt, 64),
  );
}
export const publicUser = (u) =>
  u
    ? {
        id: u.id,
        nombre: u.nombre,
        email: u.email,
        telefono: u.telefono,
        rol: u.rol,
      }
    : null;
const digest = (token) => createHash('sha256').update(token).digest('hex');
export function newSession(user, res) {
  const token = randomBytes(32).toString('hex');
  run('DELETE FROM sesiones WHERE expira < ?', Date.now());
  run(
    'INSERT INTO sesiones VALUES(?,?,?)',
    digest(token),
    user.id,
    Date.now() + 604800000,
  );
  res.cookie('urbano_session', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 604800000,
    path: '/',
  });
}
export function session(req, res, next) {
  const token = req.headers.cookie
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith('urbano_session='))
    ?.slice(15);
  req.sessionToken = token ? digest(token) : null;
  req.user = token
    ? publicUser(
        one(
          'SELECT u.* FROM sesiones s JOIN usuarios u ON u.id=s.idUsuario WHERE s.token=? AND s.expira>?',
          req.sessionToken,
          Date.now(),
        ),
      )
    : null;
  next();
}
export function requireUser(req, res, next) {
  if (!req.user)
    return next(new AppError('Iniciá sesión para continuar.', 401));
  next();
}
export function requireAdmin(req, res, next) {
  if (!req.user)
    return next(new AppError('Iniciá sesión para continuar.', 401));
  if (req.user.rol !== 'admin')
    return next(new AppError('No tenés permiso para esta operación.', 403));
  next();
}
