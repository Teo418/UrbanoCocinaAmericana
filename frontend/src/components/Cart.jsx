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
  // Vive acá para no perderse si la persona tiene que ingresar antes de confirmar.
  const [delivery, setDelivery] = useState({
    type: 'retiro',
    address: '',
    sede: '',
  });
  const { notify } = useNotifications();
  function update(next) {
    setItems(next);
    try {
      localStorage.setItem('urbano-cart', JSON.stringify(next));
    } catch {
      notify(
        'El navegador no pudo conservar el pedido al cerrar la página.',
        'error',
      );
    }
  }
  function setQuantity(product, cantidad) {
    const { id, nombre, precio } = product;
    if (cantidad > 99) return;
    if (cantidad < 1) update(items.filter((item) => item.id !== id));
    else if (items.some((item) => item.id === id))
      update(
        items.map((item) => (item.id === id ? { ...item, cantidad } : item)),
      );
    else update([...items, { id, nombre, precio, cantidad }]);
  }
  const count = items.reduce((sum, item) => sum + item.cantidad, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0,
  );
  return (
    <Context.Provider
      value={{
        items,
        update,
        setQuantity,
        count,
        subtotal,
        delivery,
        setDelivery,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCart = () => useContext(Context);
