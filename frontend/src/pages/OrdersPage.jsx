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
      <div className="page-heading">
        <h1>{user.rol === 'admin' ? 'Pedidos del local' : 'Mis pedidos'}</h1>
        <Button variant="secondary" busy={r.loading} onClick={r.reload}>
          Actualizar
        </Button>
      </div>
      {r.loading ? (
        <ResourceState loading />
      ) : r.error ? (
        <ResourceState title="No pudimos cargar los pedidos" onRetry={r.reload}>
          {r.error.message}
        </ResourceState>
      ) : !r.data.length ? (
        <ResourceState title="Todavía no hay pedidos" icon="bag">
          {user.rol !== 'admin' && <a href="#/menu">Ver la carta</a>}
        </ResourceState>
      ) : (
        r.data.map((p) => (
          <article className="record" key={p.id}>
            <div className="record__text">
              <h2>
                Pedido #{p.id}{' '}
                <span className={`status status--${p.estado}`}>{p.estado}</span>
              </h2>
              <p>
                {new Date(p.fechaHora).toLocaleString('es-AR', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
                , {p.tipoEntrega}
                {p.sede && ` en ${p.sede}`}
              </p>
            </div>
            <strong className="record__price">
              {formatPrice(p.total / 100)}
            </strong>
            <div className="record__actions">
              <Button
                variant="secondary"
                busy={busy}
                onClick={() => view(p.id)}
              >
                Ver detalle<span className="sr-only"> #{p.id}</span>
              </Button>
              {p.estado === 'pendiente' && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => setAction({ id: p.id, state: 'cancelado' })}
                  >
                    Cancelar<span className="sr-only"> pedido #{p.id}</span>
                  </Button>
                  {user.rol === 'admin' && (
                    <Button
                      onClick={() =>
                        setAction({ id: p.id, state: 'completado' })
                      }
                    >
                      Completar<span className="sr-only"> pedido #{p.id}</span>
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
                : `Retiro en ${detail.sede || 'el local'}`}
            </p>
            <ul className="detail-lines">
              {detail.items.map((i) => (
                <li key={i.id}>
                  <span>
                    {i.cantidad} × {i.nombre}
                  </span>
                  <span>{formatPrice(i.subtotal / 100)}</span>
                </li>
              ))}
              {detail.tipoEntrega === 'delivery' && (
                <li>
                  <span>Envío</span>
                  <span>{formatPrice(detail.costoEntrega / 100)}</span>
                </li>
              )}
              <li>
                <strong>Total</strong>
                <strong>{formatPrice(detail.total / 100)}</strong>
              </li>
            </ul>
            <p>Se paga al recibir o retirar.</p>
          </>
        )}
      </Dialog>
      <Dialog
        open={!!action}
        title={
          action?.state === 'cancelado'
            ? '¿Cancelar el pedido?'
            : '¿Completar el pedido?'
        }
        onClose={() => setAction(null)}
        busy={busy}
      >
        <p>
          El pedido #{action?.id} quedará {action?.state}. No se puede reabrir.
        </p>
        <div className="dialog__actions">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => setAction(null)}
          >
            Volver
          </Button>
          <Button
            variant={action?.state === 'cancelado' ? 'danger' : 'primary'}
            busy={busy}
            onClick={change}
          >
            {action?.state === 'cancelado'
              ? 'Cancelar pedido'
              : 'Completar pedido'}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
