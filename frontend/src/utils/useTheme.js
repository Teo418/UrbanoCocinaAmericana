import { useEffect, useState } from 'react';

export const THEME_KEY = 'urbano-theme';
const COLORS = { light: '#ffffff', dark: '#1b1a1c' };

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function deviceTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

// Sigue al dispositivo hasta que la persona elige un modo.
export function useTheme() {
  const [theme, setTheme] = useState(() => savedTheme() || deviceTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', COLORS[theme]);
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query?.addEventListener) return;
    const follow = () => {
      if (!savedTheme()) setTheme(deviceTheme());
    };
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Sin almacenamiento, el modo dura hasta cerrar la página.
    }
  }

  return { theme, toggleTheme };
}
