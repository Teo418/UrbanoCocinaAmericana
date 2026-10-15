import { useCallback, useMemo, useRef, useState } from 'react';
import { deleteReserva, getReserva, getReservas } from '../services/reservasService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { formatDate, formatTime } from '../utils/dates.js';
import { reservaStates, stateLabel } from '../utils/content.js';
import { useNotifications } from '../components/Notifications.jsx';
import ReservaDetails from '../components/ReservaDetails.jsx';
import ResourceState from '../components/ResourceState.jsx';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';

function DetailContent({ id }) {
  const loader = useCallback((options) => getReserva(id, options), [id]);
  const { data, loading, error, reload } = useAsyncResource(loader);
  if (loading) return <ResourceState loading compact />;
  if (error) return <ResourceState compact title="No pudimos consultar esta reserva" onRetry={reload}>{error.message}</ResourceState>;
  return <><ReservaDetails reserva={data} /><a className="button button--primary" href={`#/reservas/${id}/editar`}>Editar reserva <Icon name="edit" /></a></>;
}

export default function ReservasPage() {
  const { data, loading, error, reload } = useAsyncResource(getReservas);
  const { notify } = useNotifications();
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [detailId, setDetailId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const rows = useMemo(() => (data || [])
    .filter((item) => (!date || item.fecha === date) && (!status || item.estado === status)
      && (!search.trim() || String(item.id) === search.trim().replace(/^#/, '') || String(item.idCliente) === search.trim().replace(/^#/, '')))
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`)), [data, date, status, search]);

  function clearFilters() {
    setSearch('');
    setDate('');
    setStatus('');
  }

  async function remove() {
    if (!toDelete || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await deleteReserva(toDelete.id);
      notify(`La reserva #${toDelete.id} se eliminó correctamente.`);
      setToDelete(null);
      reload();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  return <div className="container page reservations-page">
    <a className="back-link" href="#/">Volver al inicio</a>
    <div className="page-heading"><div><h1>Reservas.</h1><p>Consultá y organizá las próximas visitas.</p></div><a className="button button--primary" href="#/reservar"><Icon name="plus" />Nueva reserva</a></div>
    <div className="filters filters--reservations">
      <Field label="Número de reserva o cliente" type="search" inputMode="numeric" placeholder="Ej. 12" value={search} onChange={(event) => setSearch(event.target.value)} />
      <Field label="Fecha" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      <Field label="Estado" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Todos los estados</option>{reservaStates.map((state) => <option key={state.value} value={state.value}>{state.label}</option>)}</Field>
      <Button variant="secondary" icon="refresh" busy={loading} onClick={reload}>Actualizar</Button>
    </div>
    {loading ? <ResourceState loading /> : error ? <ResourceState title="No pudimos cargar las reservas" onRetry={reload}>{error.message}</ResourceState>
      : !data.length ? <ResourceState title="Todavía no hay reservas" icon="calendar">Creá la primera reserva con el botón «Nueva reserva».</ResourceState>
        : <><div className="results-toolbar"><p role="status">{rows.length} {rows.length === 1 ? 'reserva' : 'reservas'}{search || date || status ? ` de ${data.length}` : ''}</p>{(search || date || status) && <Button variant="text" onClick={clearFilters}>Limpiar filtros</Button>}</div>
          {rows.length ? <div className="table-wrapper"><table className="reservations-table" role="table"><caption className="sr-only">Reservas ordenadas de la fecha más reciente a la más antigua</caption><thead><tr><th scope="col">Reserva</th><th scope="col">Fecha y hora</th><th scope="col">Personas</th><th scope="col">Cliente</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead><tbody>{rows.map((reserva) => <tr key={reserva.id}>
            <td data-label="Reserva"><button type="button" className="reservation-id" onClick={() => setDetailId(reserva.id)} aria-label={`Ver detalle de la reserva ${reserva.id}`}>#{reserva.id}</button></td>
            <td data-label="Fecha y hora"><div>{formatDate(reserva.fecha, { month: 'short' })}</div><span className="table-time">{formatTime(reserva.hora)} h</span></td>
            <td data-label="Personas">{reserva.cantidadPersonas}</td><td data-label="Cliente">#{reserva.idCliente}</td>
            <td data-label="Estado"><span className={`status status--${reserva.estado}`}>{stateLabel(reserva.estado)}</span></td>
            <td data-label="Acciones"><div className="row-actions"><a className="icon-button" href={`#/reservas/${reserva.id}/editar`} aria-label={`Editar reserva ${reserva.id}`} title="Editar reserva"><Icon name="edit" /></a><button type="button" className="icon-button icon-button--danger" onClick={() => setToDelete(reserva)} aria-label={`Eliminar reserva ${reserva.id}`} title="Eliminar reserva"><Icon name="trash" /></button></div></td>
          </tr>)}</tbody></table></div> : <ResourceState title="No hay reservas con esos filtros" icon="search">Probá otra fecha o limpiá los filtros.</ResourceState>}
        </>}
    <Dialog open={detailId !== null} onClose={() => setDetailId(null)} title="Detalle de la reserva">{detailId !== null && <DetailContent id={detailId} />}</Dialog>
    <Dialog open={!!toDelete} onClose={() => setToDelete(null)} title="¿Eliminar esta reserva?" busy={deleting}>
      {toDelete && <><p>Vas a eliminar la reserva <strong>#{toDelete.id}</strong> del {formatDate(toDelete.fecha)} a las {formatTime(toDelete.hora)}. Esta acción no se puede deshacer.</p><div className="dialog__actions"><Button variant="secondary" disabled={deleting} onClick={() => setToDelete(null)}>Conservar reserva</Button><Button variant="danger" icon="trash" busy={deleting} onClick={remove}>{deleting ? 'Eliminando…' : 'Eliminar reserva'}</Button></div></>}
    </Dialog>
  </div>;
}
