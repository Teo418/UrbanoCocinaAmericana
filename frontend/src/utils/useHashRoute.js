import { useSyncExternalStore } from 'react';

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function getRoute() {
  return window.location.hash.slice(1).replace(/\/+$/, '') || '/';
}

export function useHashRoute() {
  return useSyncExternalStore(subscribe, getRoute, () => '/');
}
