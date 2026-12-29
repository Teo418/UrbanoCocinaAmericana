// Guarda lo cargado mientras la persona ingresa o crea su cuenta.
const KEY = 'urbano-reserva';

export function readDraft() {
  try {
    const { fecha, hora, cantidadPersonas } = JSON.parse(
      sessionStorage.getItem(KEY),
    );
    return [fecha, hora, cantidadPersonas].every((v) => typeof v === 'string')
      ? { fecha, hora, cantidadPersonas }
      : null;
  } catch {
    return null;
  }
}

export function saveDraft({ fecha, hora, cantidadPersonas }) {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ fecha, hora, cantidadPersonas }),
    );
  } catch {
    // Sin almacenamiento, habrá que volver a completar los tres campos.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nada que limpiar.
  }
}
