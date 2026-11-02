import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

function navigate(path) {
  act(() => {
    window.history.replaceState(null, '', `#${path}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

beforeEach(() => {
  window.history.replaceState(null, '', '#/');
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Portada y navegación', () => {
  it('muestra la estructura del boceto sin depender del backend', () => {
    render(<StrictMode><App /></StrictMode>);
    const main = screen.getByRole('main');

    expect(within(main).getByRole('heading', { level: 1, name: 'Urbano Cocina Americana' })).toBeVisible();
    expect(within(main).getByRole('heading', { name: '¿Quiénes somos?' })).toBeVisible();
    expect(within(main).getByRole('heading', { name: 'Nuestros destacados' })).toBeVisible();
    expect(within(main).getByRole('heading', { name: 'El lugar' })).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('navega a la carta y muestra su estado pendiente sin inventar productos', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Ver menú' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'La carta' })).toBeVisible();
    expect(screen.getByText('Los platos y sus precios todavía no están publicados. Volvé a visitarnos pronto.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Menú' })).toHaveAttribute('aria-current', 'page');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([['/nosotros', '¿Quiénes somos?'], ['/galeria', 'El lugar']])(
    'permite acceder directamente a la sección %s y enfoca su contenido',
    (path, title) => {
      navigate(path);
      render(<App />);

      expect(screen.getByRole('region', { name: title })).toHaveFocus();
      expect(screen.getByRole('heading', { name: title })).toBeVisible();
    },
  );

  it('cierra la navegación con Escape y devuelve el foco al botón', () => {
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'Abrir navegación' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(screen.getByRole('navigation'), { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('el enlace de salto enfoca el contenido sin cambiar la ruta', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Saltar al contenido' }));

    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('#/');
  });

  it.each([['/', 'Inicio', 'main'], ['/galeria', 'Galería', 'region'], ['/nosotros', 'Sobre nosotros', 'region']])(
    'enfoca el contenido al volver a elegir la ruta actual %s',
    (path, name, role) => {
      navigate(path);
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Abrir navegación' }));
      const link = within(screen.getByRole('navigation')).getByRole('link', { name });
      link.focus();
      fireEvent.click(link);

      const target = role === 'main' ? screen.getByRole('main')
        : screen.getByRole('region', { name: path === '/galeria' ? 'El lugar' : '¿Quiénes somos?' });
      expect(target).toHaveFocus();
      expect(screen.getByRole('button', { name: 'Abrir navegación' })).toHaveAttribute('aria-expanded', 'false');
      expect(window.location.hash).toBe(`#${path}`);
    },
  );

  it('abre el formulario de reserva sin necesitar consultas previas a la API', async () => {
    render(<App />);
    fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: /Reservar mesa/ }));

    expect(await screen.findByRole('heading', { name: 'Reservá tu mesa.' })).toBeVisible();
    expect(screen.getByRole('form', { name: 'Solicitar reserva' })).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('ofrece recuperación para una ruta desconocida', () => {
    navigate('/no-existe');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'No encontramos esta página.' })).toBeVisible();
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '#/');
  });

  it('reacciona a los cambios de ruta y restaura el foco en el contenido', async () => {
    render(<App />);
    navigate('/menu');
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    expect(screen.getByRole('heading', { level: 1, name: 'La carta' })).toBeVisible();
  });
});

describe('Acciones informativas y galería', () => {
  it.each([
    ['Pedir delivery', 'Pedir delivery', /El delivery online todavía no está habilitado/],
    ['Próximos eventos', 'Próximos eventos', /Todavía no hay eventos anunciados/],
    ['Agregar fotos', 'Compartí tu mirada', /La carga de fotos todavía no está habilitada/],
  ])('responde a %s con información clara', (button, title, message) => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: button }));
    const dialog = screen.getByRole('dialog', { name: title });

    expect(within(dialog).getByText(message)).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Entendido' }));
    expect(dialog).not.toHaveAttribute('open');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('permite cerrar un diálogo con Escape', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Próximos eventos' }));
    const dialog = screen.getByRole('dialog', { name: 'Próximos eventos' });

    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(dialog).not.toHaveAttribute('open');
  });

  it('recorre las fotos sin superar los límites de la galería', () => {
    render(<App />);
    const previous = screen.getByRole('button', { name: 'Fotos anteriores' });
    const next = screen.getByRole('button', { name: 'Fotos siguientes' });

    expect(previous).toBeDisabled();
    expect(screen.getByText('1–5 de 6')).toBeVisible();
    fireEvent.click(next);
    expect(screen.getByText('2–6 de 6')).toBeVisible();
    expect(next).toBeDisabled();

    fireEvent.click(previous);
    expect(screen.getByText('1–5 de 6')).toBeVisible();
    expect(previous).toBeDisabled();
  });

  it('amplía una imagen y permite recorrer el resto con teclado', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Ampliar imagen ilustrativa: Una mesa para compartir' }));
    const dialog = screen.getByRole('dialog', { name: 'Imagen ilustrativa' });

    expect(within(dialog).getByRole('img')).toHaveAttribute('alt', expect.stringContaining('Salón'));
    expect(within(dialog).getByRole('button', { name: 'Anterior' })).toBeDisabled();

    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt', expect.stringContaining('Hamburguesa'));
    expect(within(dialog).getByText('2 / 6')).toBeVisible();

    fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
    expect(within(dialog).getByText('1 / 6')).toBeVisible();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cerrar ventana' }));
    expect(dialog).not.toHaveAttribute('open');
  });

  it('muestra los créditos y aclara el carácter ilustrativo del material', () => {
    render(<App />);

    expect(screen.getByText('Galería ilustrativa de ambientes y cocina. No son fotografías del local.')).toBeVisible();
    fireEvent.click(screen.getByText('Créditos de imágenes'));
    expect(screen.getByRole('link', { name: 'Licencia Unsplash' })).toHaveAttribute('href', 'https://unsplash.com/license');
  });
});
