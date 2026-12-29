const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  // La carta muestra los precios enteros sin centavos.
  trailingZeroDisplay: 'stripIfInteger',
});

export function formatPrice(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    return 'Precio no disponible';
  }

  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0
    ? priceFormatter.format(amount)
    : 'Precio no disponible';
}

export function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const source = value.trim();

  try {
    const url = new URL(source, globalThis.location?.href || 'http://localhost/');
    return url.protocol === 'http:' || url.protocol === 'https:' ? source : '';
  } catch {
    return '';
  }
}
