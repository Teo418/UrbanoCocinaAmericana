import { useRef, useState } from 'react';
import {
  getConfig,
  listProducts,
  saveResource,
} from '../services/siteService.js';
import { formatPrice } from '../utils/format.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import Button from './Button.jsx';
import { useCart } from './Cart.jsx';
import Field from './Field.jsx';
import SedeField from './SedeField.jsx';
import { useErrorNotification, useNotifications } from './Notifications.jsx';
import ResourceState from './ResourceState.jsx';
import { useSession } from './Session.jsx';
import Stepper from './Stepper.jsx';

// El pedido completo en un solo paso. Se usa al costado de la carta y en /carrito.
export default function Order({ level = 2 }) {
  const cart = useCart();
  const session = useSession();
  const { notify } = useNotifications();
  const config = useAsyncResource(getConfig);
  useErrorNotification(config.error);
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const title = useRef(null);
  const Title = `h${level}`;

  const canDeliver =
    !!config.data &&
    config.data.costoDelivery !== null &&
    !!config.data.cobertura?.trim();
  const delivery = canDeliver && cart.delivery.type === 'delivery';
  const fee = delivery ? config.data.costoDelivery : 0;

  const sedes = config.data?.sedes || [];
  const sede =
    sedes.length === 1
      ? sedes[0].nombre
      : sedes.find(({ nombre }) => nombre === cart.delivery.sede)?.nombre || '';

  async function refresh() {
    setBusy(true);
    try {
      const products = await listProducts();
      cart.update(
        cart.items.flatMap((item) => {
          const product = products.find((p) => p.id === item.id && p.disponible);
          return product
            ? [{ ...item, nombre: product.nombre, precio: product.precio }]
            : [];
        }),
      );
      config.reload();
      setConflict(false);
      notify('Actualizamos tu pedido. Revisá el total y confirmá de nuevo.');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || conflict || !session.user) return;
    setBusy(true);
    try {
      const order = await saveResource('pedidos', {
        tipoEntrega: delivery ? 'delivery' : 'retiro',
        direccion: delivery ? cart.delivery.address : '',
        sede: delivery ? '' : sede,
        costoEntrega: fee,
        items: cart.items.map((item) => ({
          idProducto: item.id,
          cantidad: item.cantidad,
          precio: item.precio,
        })),
      });
      cart.update([]);
      notify(`Recibimos tu pedido #${order.id}. Pagás al recibir o retirar.`);
      window.location.hash = '/pedidos';
    } catch (error) {
      notify(error.message, 'error');
      if (error.status === 409) setConflict(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ticket">
      <Title ref={title} tabIndex={-1}>
        Tu pedido
      </Title>
      {!cart.items.length ? (
        <p className="ticket__empty">
          Todavía está vacío. Tocá <strong>+</strong> en un plato de{' '}
          <a href="#/menu">la carta</a> para sumarlo.
        </p>
      ) : (
        <form onSubmit={submit} aria-busy={busy} aria-label="Tu pedido">
          <ul className="ticket__items">
            {cart.items.map((item) => (
              <li key={item.id}>
                <span className="ticket__name">{item.nombre}</span>
                <span className="ticket__price">
                  {formatPrice((item.precio * item.cantidad) / 100)}
                </span>
                <Stepper
                  name={item.nombre}
                  quantity={item.cantidad}
                  disabled={busy}
                  onChange={(cantidad) => cart.setQuantity(item, cantidad)}
                  onEmpty={() => title.current?.focus()}
                />
              </li>
            ))}
          </ul>
          {config.loading ? (
            <ResourceState loading />
          ) : config.error ? (
            <ResourceState
              title="No pudimos consultar la entrega"
              onRetry={config.reload}
            >
              {config.error.message}
            </ResourceState>
          ) : (
            <>
              <fieldset className="segmented" disabled={busy}>
                <legend className="sr-only">¿Cómo lo querés recibir?</legend>
                {[
                  ['retiro', 'Retiro'],
                  ['delivery', 'Delivery'],
                ].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="entrega"
                      value={value}
                      checked={(value === 'delivery') === delivery}
                      disabled={value === 'delivery' && !canDeliver}
                      onChange={() =>
                        cart.setDelivery({ ...cart.delivery, type: value })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
              {delivery ? (
                <>
                  <Field
                    label="Dirección de entrega"
                    required
                    maxLength={500}
                    autoComplete="street-address"
                    hint={config.data.cobertura}
                    value={cart.delivery.address}
                    disabled={busy}
                    onChange={(event) =>
                      cart.setDelivery({
                        ...cart.delivery,
                        address: event.target.value,
                      })
                    }
                  />
                  <p className="ticket__line">
                    <span>Envío</span>
                    <span>{formatPrice(fee / 100)}</span>
                  </p>
                </>
              ) : (
                <SedeField
                  label="¿Dónde lo retirás?"
                  hint={canDeliver ? undefined : 'Por ahora no hay delivery.'}
                  sedes={sedes}
                  value={sede}
                  disabled={busy}
                  onChange={(event) =>
                    cart.setDelivery({
                      ...cart.delivery,
                      sede: event.target.value,
                    })
                  }
                />
              )}
              <p className="ticket__line ticket__total">
                <span>Total</span>
                <span>{formatPrice((cart.subtotal + fee) / 100)}</span>
              </p>
              {conflict && (
                <Button busy={busy} onClick={refresh}>
                  Actualizar pedido
                </Button>
              )}
              {session.user ? (
                <Button
                  variant="action"
                  type="submit"
                  busy={busy}
                  disabled={conflict}
                >
                  Confirmar pedido
                </Button>
              ) : (
                <a
                  className="button button--action"
                  href="#/ingresar?volver=%2Fcarrito"
                >
                  Ingresar para confirmar
                </a>
              )}
              <p className="ticket__note">Pagás al recibir o retirar.</p>
            </>
          )}
        </form>
      )}
    </div>
  );
}
