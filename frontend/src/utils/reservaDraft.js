// Guarda lo cargado mientras la persona ingresa o crea su cuenta.
const KEY = 'urbano-reserva';

export function readDraft() {
  try {
    const { sede, fecha, hora, cantidadPersonas } = JSON.parse(
      sessionStorage.getItem(KEY),
    );
    return [sede, fecha, hora, cantidadPersonas].every(
      (v) => typeof v === 'string',
    )
      ? { sede, fecha, hora, cantidadPersonas }
      : null;
  } catch {
    return null;
  }
}

export function saveDraft({ sede, fecha, hora, cantidadPersonas }) {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ sede, fecha, hora, cantidadPersonas }),
    );
  } catch {
    // Sin almacenamiento, habrá que volver a completar los campos.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nada que limpiar.
  }
}
