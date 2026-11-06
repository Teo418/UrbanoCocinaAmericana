import { useState } from 'react';
import { useCart } from '../components/Cart.jsx';
import { useSession } from '../components/Session.jsx';
import {
  useNotifications,
  useErrorNotification,
} from '../components/Notifications.jsx';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import {
  getConfig,
  listProducts,
  saveResource,
} from '../services/siteService.js';
import { formatPrice } from '../utils/format.js';
import Field from '../components/Field.jsx';
import Button from '../components/Button.jsx';
import ResourceState from '../components/ResourceState.jsx';
export default function CartPage() {
  const cart = useCart(),
    session = useSession(),
    { notify } = useNotifications(),
    r = useAsyncResource(getConfig);
  useErrorNotification(r.error);
  const [type, setType] = useState('retiro'),
    [address, setAddress] = useState(''),
    [busy, setBusy] = useState(false),
    [conflict, setConflict] = useState(false);
  const fee = type === 'delivery' ? r.data?.costoDelivery || 0 : 0,
    total = cart.items.reduce((n, p) => n + p.precio * p.cantidad, fee);
  async function refresh() {
    setBusy(true);
    try {
      const products = await listProducts();
      cart.update(
        cart.items.flatMap((i) => {
          const p = products.find((p) => p.id === i.id && p.disponible);
          return p ? [{ ...i, nombre: p.nombre, precio: p.precio }] : [];
        }),
      );
      r.reload();
      setConflict(false);
      notify('Carrito actualizado. Revisá el total y confirmá nuevamente.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || conflict) return;
    setBusy(true);
    try {
      const p = await saveResource('pedidos', {
        tipoEntrega: type,
        direccion: address,
        costoEntrega: fee,
        items: cart.items.map((p) => ({
          idProducto: p.id,
          cantidad: p.cantidad,
          precio: p.precio,
        })),
      });
      cart.update([]);
      notify(`Pedido #${p.id} recibido. Pagás al recibir o retirar.`);
      window.location.hash = '/pedidos';
    } catch (e) {
      notify(e.message, 'error');
      if (e.status === 409) setConflict(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <h1>Tu pedido</h1>
      {!cart.items.length ? (
        <ResourceState title="Tu carrito está vacío">
          <a href="#/menu">Elegir productos</a>
        </ResourceState>
      ) : (
        <form onSubmit={submit} aria-busy={busy}>
          {cart.items.map((p) => (
            <article className="data-card" key={p.id}>
              <h2>{p.nombre}</h2>
              <p>{formatPrice(p.precio / 100)} por unidad</p>
              <Field
                label={`Cantidad de ${p.nombre}`}
                type="number"
                min="1"
                max="99"
                required
                value={p.cantidad}
                disabled={busy}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isInteger(n) && n > 0 && n <= 99)
                    cart.update(
                      cart.items.map((x) =>
                        x.id === p.id ? { ...x, cantidad: n } : x,
                      ),
                    );
                }}
              />
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() =>
                  cart.update(cart.items.filter((x) => x.id !== p.id))
                }
              >
                Quitar {p.nombre}
              </Button>
            </article>
          ))}
          {r.loading ? (
            <ResourceState loading />
          ) : r.error ? (
            <ResourceState
              title="No pudimos consultar la entrega"
              onRetry={r.reload}
            >
              {r.error.message}
            </ResourceState>
          ) : (
            <>
              <Field
                label="Modalidad de entrega"
                value={type}
                disabled={busy}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="retiro">Retirar en el local</option>
                <option
                  value="delivery"
                  disabled={
                    r.data.costoDelivery === null || !r.data.cobertura.trim()
                  }
                >
                  Delivery
                </option>
              </Field>
              {type === 'delivery' ? (
                <>
                  <p>
                    Cobertura: {r.data.cobertura}. Entrega:{' '}
                    {formatPrice(fee / 100)}
                  </p>
                  <Field
                    label="Dirección de entrega"
                    required
                    maxLength={500}
                    autoComplete="street-address"
                    value={address}
                    disabled={busy}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </>
              ) : (
                <p>
                  Retirá en {r.data.direccion}. {r.data.horarios}
                </p>
              )}
              <p>
                <strong>Total: {formatPrice(total / 100)}</strong>
              </p>
              <p>Pagás al recibir o retirar.</p>
              {conflict && (
                <Button busy={busy} onClick={refresh}>
                  Actualizar carrito
                </Button>
              )}
              {session.user ? (
                <Button type="submit" busy={busy} disabled={conflict}>
                  Confirmar pedido
                </Button>
              ) : (
                <a
                  className="button button--primary"
                  href="#/ingresar?volver=%2Fcarrito"
                >
                  Ingresar para confirmar
                </a>
              )}
            </>
          )}
        </form>
      )}
    </div>
  );
}
