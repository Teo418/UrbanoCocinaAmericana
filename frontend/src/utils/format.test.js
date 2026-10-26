import { describe, expect, it } from 'vitest';
import { formatPrice, safeImageUrl } from './format.js';

describe('Precios en pesos argentinos', () => {
  it('formatea números con separadores locales y centavos', () => {
    expect(formatPrice(12500.5).replace(/\s/g, ' ')).toBe('$ 12.500,50');
    expect(formatPrice('12500.5')).toBe(formatPrice(12500.5));
    expect(formatPrice(0).replace(/\s/g, ' ')).toBe('$ 0,00');
  });

  it.each([null, undefined, '', ' ', 'abc', -1, NaN, Infinity, true])(
    'no presenta un precio inventado para %s',
    (value) => expect(formatPrice(value)).toBe('Precio no disponible'),
  );
});

describe('URL de imágenes', () => {
  it.each(['/images/plato.webp', './foto.jpg', 'https://example.com/plato.png', 'http://localhost:3001/foto.jpg'])(
    'permite rutas locales y HTTP: %s',
    (value) => expect(safeImageUrl(value)).toBe(value),
  );

  it('elimina espacios exteriores de una URL', () => {
    expect(safeImageUrl(' /images/plato.webp ')).toBe('/images/plato.webp');
  });

  it.each(['javascript:alert(1)', 'data:text/html,<script></script>', 'file:///etc/passwd', 'ftp://example.com/foto.jpg', 'https://[', '', null])(
    'descarta protocolos o valores no admitidos: %s',
    (value) => expect(safeImageUrl(value)).toBe(''),
  );
});
