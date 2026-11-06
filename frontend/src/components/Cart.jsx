import { createContext, useContext, useState } from 'react';
import { useNotifications } from './Notifications.jsx';
const Context = createContext(null);
function read() {
  try {
    const value = JSON.parse(localStorage.getItem('urbano-cart') || '[]');
    return Array.isArray(value)
      ? value.filter(
          (p) =>
            Number.isSafeInteger(p.id) &&
            Number.isSafeInteger(p.cantidad) &&
            p.cantidad > 0 &&
            p.cantidad <= 99 &&
            typeof p.nombre === 'string' &&
            Number.isSafeInteger(p.precio),
        )
      : [];
  } catch {
    return [];
  }
}
export function CartProvider({ children }) {
  const [items, setItems] = useState(read);
  const { notify } = useNotifications();
  function update(next) {
    setItems(next);
    try {
      localStorage.setItem('urbano-cart', JSON.stringify(next));
    } catch {
      notify(
        'El navegador no pudo conservar el carrito al cerrar la página.',
        'error',
      );
    }
  }
  function add(p) {
    const old = items.find((x) => x.id === p.id);
    if (old?.cantidad >= 99) return;
    update(
      old
        ? items.map((x) =>
            x.id === p.id ? { ...x, cantidad: x.cantidad + 1 } : x,
          )
        : [
            ...items,
            { id: p.id, nombre: p.nombre, precio: p.precio, cantidad: 1 },
          ],
    );
    notify('Producto agregado al carrito.');
  }
  return (
    <Context.Provider value={{ items, update, add }}>
      {children}
    </Context.Provider>
  );
}
export const useCart = () => useContext(Context);
