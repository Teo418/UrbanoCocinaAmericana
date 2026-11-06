import { useState } from 'react';
import { useSession } from '../components/Session.jsx';
import { listOrders, getOrder, saveResource } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import {
  useNotifications,
  useErrorNotification,
} from '../components/Notifications.jsx';
import { formatPrice } from '../utils/format.js';
import ResourceState from '../components/ResourceState.jsx';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
export default function OrdersPage() {
  const { user } = useSession(),
    r = useAsyncResource(listOrders),
    { notify } = useNotifications();
  useErrorNotification(r.error);
  const [detail, setDetail] = useState(null),
    [action, setAction] = useState(null),
    [busy, setBusy] = useState(false);
  async function view(id) {
    setBusy(true);
    try {
      setDetail(await getOrder(id));
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function change() {
    setBusy(true);
    try {
      await saveResource('pedidos', { estado: action.state }, action.id);
      setAction(null);
      r.reload();
      notify('Pedido actualizado.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <h1>{user.rol === 'admin' ? 'Pedidos del local' : 'Mis pedidos'}</h1>
      <Button variant="secondary" busy={r.loading} onClick={r.reload}>
        Actualizar
      </Button>
      {r.loading ? (
        <ResourceState loading />
      ) : r.error ? (
        <ResourceState title="No pudimos cargar los pedidos" onRetry={r.reload}>
          {r.error.message}
        </ResourceState>
      ) : !r.data.length ? (
        <ResourceState title="Todavía no hay pedidos" />
      ) : (
        r.data.map((p) => (
          <article className="data-card" key={p.id}>
            <h2>Pedido #{p.id}</h2>
            <p>
              {new Date(p.fechaHora).toLocaleString('es-AR')} · {p.tipoEntrega}{' '}
              · {p.estado}
            </p>
            <p>{formatPrice(p.total / 100)}</p>
            <div className="form-actions">
              <Button
                variant="secondary"
                busy={busy}
                onClick={() => view(p.id)}
              >
                Ver detalle #{p.id}
              </Button>
              {p.estado === 'pendiente' && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => setAction({ id: p.id, state: 'cancelado' })}
                  >
                    Cancelar pedido #{p.id}
                  </Button>
                  {user.rol === 'admin' && (
                    <Button
                      onClick={() =>
                        setAction({ id: p.id, state: 'completado' })
                      }
                    >
                      Completar pedido #{p.id}
                    </Button>
                  )}
                </>
              )}
            </div>
          </article>
        ))
      )}
      <Dialog
        open={!!detail}
        title={`Pedido #${detail?.id}`}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <>
            <p>
              {detail.tipoEntrega === 'delivery'
                ? detail.direccion
                : 'Retiro en el local'}
            </p>
            <ul>
              {detail.items.map((i) => (
                <li key={i.id}>
                  {i.cantidad} × {i.nombre}: {formatPrice(i.subtotal / 100)}
                </li>
              ))}
            </ul>
            <p>
              Entrega: {formatPrice(detail.costoEntrega / 100)} · Total:{' '}
              {formatPrice(detail.total / 100)}
            </p>
            <p>Pago al recibir o retirar.</p>
          </>
        )}
      </Dialog>
      <Dialog
        open={!!action}
        title="Confirmar cambio del pedido"
        onClose={() => setAction(null)}
        busy={busy}
      >
        <p>
          El pedido #{action?.id} quedará {action?.state}. No se puede reabrir.
        </p>
        <Button busy={busy} onClick={change}>
          Confirmar
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => setAction(null)}
        >
          Volver
        </Button>
      </Dialog>
    </div>
  );
}
