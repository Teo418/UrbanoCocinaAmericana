import { StrictMode } from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('Arranque del frontend', () => {
  it('muestra la pantalla inicial sin depender del backend', () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );

    const main = screen.getByRole('main', { name: 'Urbano Cocina Americana' });

    expect(within(main).getByRole('heading', {
      level: 1,
      name: 'Urbano Cocina Americana',
    })).toBeVisible();
    expect(within(main).getByText('Estamos preparando nuestra nueva web.')).toBeVisible();
  });
});
