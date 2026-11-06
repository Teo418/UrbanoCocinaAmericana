import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { one } from '../repositories/siteRepository.js';
import { fail } from '../utils/validation.js';
export const directory = resolve(
  process.env.UPLOAD_DIR ||
    fileURLToPath(new URL('../../data/uploads', import.meta.url)),
);
const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 3 },
}).single('imagen');
export function upload(req, res, next) {
  receive(req, res, (error) =>
    error
      ? next(
          Object.assign(
            new Error('Subí una sola imagen JPG, PNG o WebP de hasta 5 MB.'),
            { statusCode: 400, isOperational: true },
          ),
        )
      : next(),
  );
}
export function saveImage(file) {
  if (!file) fail('Seleccioná una imagen.');
  const b = file.buffer;
  const type = b
    .subarray(0, 8)
    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    ? 'png'
    : b[0] === 255 && b[1] === 216 && b[2] === 255
      ? 'jpg'
      : b.subarray(0, 4).toString() === 'RIFF' &&
          b.subarray(8, 12).toString() === 'WEBP'
        ? 'webp'
        : null;
  if (!type) fail('Formato inválido. Usá JPG, PNG o WebP.');
  mkdirSync(directory, { recursive: true });
  const name = `${randomUUID()}.${type}`;
  writeFileSync(join(directory, name), b);
  return name;
}
export function deleteImage(name) {
  if (
    name &&
    /^[a-f0-9-]+\.(png|jpg|webp)$/.test(name) &&
    existsSync(join(directory, name))
  )
    unlinkSync(join(directory, name));
}
export function imageResponse(req, res) {
  const name = req.params.file;
  if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(name))
    fail('Imagen no encontrada.', 404);
  const product = one('SELECT id FROM productos WHERE imagen=?', name),
    photo = one('SELECT * FROM fotos WHERE imagen=?', name);
  if (
    !product &&
    (!photo ||
      (photo.estado !== 'aprobada' &&
        req.user?.rol !== 'admin' &&
        req.user?.id !== photo.idCliente))
  )
    fail('Imagen no encontrada.', 404);
  if (!existsSync(join(directory, name))) fail('Imagen no encontrada.', 404);
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  res.sendFile(join(directory, name));
}
