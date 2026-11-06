import { useAsyncResource } from '../utils/useAsyncResource.js';
import { listEvents } from '../services/siteService.js';
import { formatDate } from '../utils/dates.js';
import ResourceState from './ResourceState.jsx';
import { useErrorNotification } from './Notifications.jsx';
export default function EventsContent() {
  const r = useAsyncResource(listEvents);
  useErrorNotification(r.error);
  return r.loading ? (
    <ResourceState loading />
  ) : r.error ? (
    <ResourceState title="No pudimos cargar los eventos" onRetry={r.reload}>
      {r.error.message}
    </ResourceState>
  ) : (
    <div>
      {r.data
        .filter(
          (e) =>
            e.estado === 'publicado' &&
            e.fecha >= new Date().toLocaleDateString('sv-SE'),
        )
        .map((e) => (
          <article className="data-card" key={e.id}>
            <h3>{e.nombre}</h3>
            <p>{formatDate(e.fecha)}</p>
            <p>{e.descripcion}</p>
          </article>
        ))}
      {!r.data.some(
        (e) =>
          e.estado === 'publicado' &&
          e.fecha >= new Date().toLocaleDateString('sv-SE'),
      ) && <p>No hay próximos eventos publicados.</p>}
    </div>
  );
}
