import { useState } from 'react';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import { DEMO_KEY } from './mode.js';

function resetDemo() {
  for (const key of [DEMO_KEY, 'urbano-cart'])
    localStorage.removeItem(key);
  sessionStorage.removeItem('urbano-reserva');
  window.location.hash = '/';
  window.location.reload();
}

export default function DemoBanner() {
  const [open, setOpen] = useState(false);
  return (
    <aside className="demo-banner" aria-label="Aviso de demostración">
      <p>
        <strong>Versión de prueba.</strong> Los pedidos y las reservas no
        llegan al local.
      </p>
      <button type="button" onClick={() => setOpen(true)}>
        Reiniciar demo
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="¿Reiniciar la demo?"
      >
        <p>
          Se borran las cuentas, pedidos, reservas y cambios que hiciste en este
          navegador, y vuelven los datos de ejemplo.
        </p>
        <div className="dialog__actions">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Conservar
          </Button>
          <Button variant="danger" onClick={resetDemo}>
            Reiniciar
          </Button>
        </div>
      </Dialog>
    </aside>
  );
}
