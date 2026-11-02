import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationProvider, useNotifications } from './Notifications.jsx';

function Actions() {
  const { notify } = useNotifications();
  return <>
    <button onClick={() => notify('Reserva guardada.')}>Guardar</button>
    <button onClick={() => notify('No pudimos guardar la reserva.', 'error')}>Simular error</button>
  </>;
}

function start() {
  return render(<StrictMode><NotificationProvider><Actions /></NotificationProvider></StrictMode>);
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Notificaciones accesibles', () => {
  it('anuncia el éxito con status y lo retira después de un tiempo de lectura', () => {
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Reserva guardada.');
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('mantiene los errores hasta que la persona los cierre', () => {
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Simular error' }));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos guardar la reserva.');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('pausa la desaparición mientras se lee con el puntero', () => {
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    const toast = screen.getByRole('status');
    fireEvent.mouseEnter(toast);
    act(() => vi.advanceTimersByTime(10000));
    expect(toast).toBeVisible();
    fireEvent.mouseLeave(toast);
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('pausa la desaparición mientras un control de la notificación tiene foco', () => {
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    const close = screen.getByRole('button', { name: 'Cerrar notificación' });
    act(() => close.focus());
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole('status')).toBeVisible();
    act(() => close.blur());
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('no consume el tiempo de lectura mientras la pestaña está oculta', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get');
    hidden.mockReturnValue(false);
    start();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole('status')).toBeVisible();
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
