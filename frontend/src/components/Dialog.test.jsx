import { StrictMode, useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Dialog from './Dialog.jsx';
import { NotificationProvider, useNotifications } from './Notifications.jsx';

function DialogExample() {
  const [open, setOpen] = useState(false);
  const { notify } = useNotifications();
  return <>
    <button onClick={() => setOpen(true)}>Abrir diálogo</button>
    <Dialog open={open} onClose={() => setOpen(false)} title="Confirmar acción">
      <button onClick={() => notify('La operación falló. Volvé a intentar.', 'error')}>Simular error</button>
    </Dialog>
  </>;
}

function start() {
  return render(<StrictMode><NotificationProvider><DialogExample /></NotificationProvider></StrictMode>);
}

afterEach(() => { document.body.style.overflow = ''; });

describe('Ciclo de vida del diálogo', () => {
  it('ubica las notificaciones dentro del modal y las conserva accesibles al cerrarlo', () => {
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Abrir diálogo' }));
    const dialog = screen.getByRole('dialog', { name: 'Confirmar acción' });
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simular error' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('La operación falló.');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cerrar ventana' }));
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByRole('alert')).toBeVisible();
    expect(document.body.style.overflow).toBe('');
  });

  it('restaura el desplazamiento previo al desmontar un modal abierto', () => {
    document.body.style.overflow = 'clip';
    const { unmount } = start();
    fireEvent.click(screen.getByRole('button', { name: 'Abrir diálogo' }));
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('clip');
  });
});
