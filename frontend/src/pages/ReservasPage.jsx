import { useSession } from '../components/Session.jsx';
import { updateReserva } from '../services/reservasService.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteReserva,
  getReserva,
  getReservas,
} from '../services/reservasService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { formatDate, formatTime } from '../utils/dates.js';
import { reservaStates } from '../utils/content.js';
import {
  useErrorNotification,
  useNotifications,
} from '../components/Notifications.jsx';
import ReservaDetails from '../components/ReservaDetails.jsx';
import ReservasTable from '../components/ReservasTable.jsx';
import ResourceState from '../components/ResourceState.jsx';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import Field from '../components/Field.jsx';

function DetailContent({ id }) {
  const loader = useCallback((options) => getReserva(id, options), [id]);
  const { data, loading, error, reload } = useAsyncResource(loader);
  useErrorNotification(error);

  if (loading) return <ResourceState loading compact />;
  if (error) {
    return (
      <ResourceState
        compact
        title="No pudimos consultar esta reserva"
        onRetry={reload}
      >
        {error.message}
      </ResourceState>
    );
  }

  return (
    <>
      <ReservaDetails reserva={data} />
      <a className="button button--secondary" href={`#/reservas/${id}/editar`}>
        Editar reserva
      </a>
    </>
  );
}

export default function ReservasPage() {
  const { user } = useSession();
  const admin = user.rol === 'admin';
  const { data, loading, error, reload } = useAsyncResource(getReservas);
  useErrorNotification(error);
  const { notify } = useNotifications();
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [sede, setSede] = useState('');
  const [detailId, setDetailId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const heading = useRef(null);
  const focusAfterDelete = useRef(false);
  useEffect(() => {
    if (!toDelete && focusAfterDelete.current) {
      heading.current?.focus();
      focusAfterDelete.current = false;
    }
  }, [toDelete]);
  const sedes = [
    ...new Set((data || []).map((item) => item.sede).filter(Boolean)),
  ].sort();
  const rows = useMemo(() => {
    const query = search.trim().replace(/^#/, '');
    return (data || [])
      .filter(
        (item) =>
          (!date || item.fecha === date) &&
          (!status || item.estado === status) &&
          (!sede || item.sede === sede) &&
          (!query ||
            String(item.id) === query ||
            String(item.idCliente) === query),
      )
      .sort((a, b) =>
        `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`),
      );
  }, [data, date, status, sede, search]);
  const hasFilters = !!(search || date || status || sede);

  function clearFilters() {
    setSearch('');
    setDate('');
    setStatus('');
    setSede('');
  }

  async function remove() {
    if (!toDelete || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      if (admin) await deleteReserva(toDelete.id);
      else await updateReserva(toDelete.id, { estado: 'cancelada' });
      notify(
        `La reserva #${toDelete.id} ${admin ? 'se eliminó' : 'se canceló'} correctamente.`,
      );
      focusAfterDelete.current = true;
      setToDelete(null);
      reload();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  let results;
  if (loading) {
    results = <ResourceState loading />;
  } else if (error) {
    results = (
      <ResourceState title="No pudimos cargar las reservas" onRetry={reload}>
        {error.message}
      </ResourceState>
    );
  } else if (!data.length) {
    results = (
      <ResourceState title="Todavía no hay reservas" icon="calendar">
        Cuando haya una, la vas a ver acá con su estado.
      </ResourceState>
    );
  } else {
    results = (
      <>
        <div className="results-toolbar">
          <p role="status">
            {rows.length} {rows.length === 1 ? 'reserva' : 'reservas'}
            {hasFilters ? ` de ${data.length}` : ''}
          </p>
          {hasFilters && (
            <Button variant="text" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
        {rows.length ? (
          <ReservasTable
            admin={admin}
            reservas={rows}
            onDetail={setDetailId}
            onDelete={setToDelete}
          />
        ) : (
          <ResourceState title="No hay reservas con esos filtros" icon="search">
            Probá otra fecha o limpiá los filtros.
          </ResourceState>
        )}
      </>
    );
  }

  return (
    <div className="container page reservations-page">
      <div className="page-heading">
        <h1 ref={heading} tabIndex={-1}>
          {admin ? 'Reservas del local' : 'Mis reservas'}
        </h1>
        <a className="button button--action" href="#/reservar">
          Nueva reserva
        </a>
      </div>
      {admin && (<div className="filters">
        <Field
          label="Número de reserva o cliente"
          type="search"
          inputMode="numeric"
          placeholder="Ej. 12"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Field
          label="Sede"
          value={sede}
          onChange={(event) => setSede(event.target.value)}
        >
          <option value="">Todas las sedes</option>
          {sedes.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Field>
        <Field
          label="Fecha"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <Field
          label="Estado"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Todos los estados</option>
          {reservaStates.map((state) => (
            <option key={state.value} value={state.value}>
              {state.label}
            </option>
          ))}
        </Field>
        <Button
          variant="secondary"
          icon="refresh"
          busy={loading}
          onClick={reload}
        >
          Actualizar
        </Button>
      </div>)}
      {results}
      <Dialog
        open={detailId !== null}
        onClose={() => setDetailId(null)}
        title="Detalle de la reserva"
      >
        {detailId !== null && <DetailContent id={detailId} />}
      </Dialog>
      <Dialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title={admin ? '¿Eliminar esta reserva?' : '¿Cancelar esta reserva?'}
        busy={deleting}
      >
        {toDelete && (
          <>
            <p>
              Vas a {admin ? 'eliminar' : 'cancelar'} la reserva{' '}
              <strong>#{toDelete.id}</strong> del {formatDate(toDelete.fecha)} a
              las {formatTime(toDelete.hora)}. Esta acción no se puede deshacer.
            </p>
            <div className="dialog__actions">
              <Button
                variant="secondary"
                disabled={deleting}
                onClick={() => setToDelete(null)}
              >
                Conservar reserva
              </Button>
              <Button
                variant="danger"
                icon="trash"
                busy={deleting}
                onClick={remove}
              >
                {deleting
                  ? 'Guardando…'
                  : admin
                    ? 'Eliminar reserva'
                    : 'Cancelar reserva'}
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
