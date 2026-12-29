import { formatDate, formatTime } from '../utils/dates.js';
import { useSession } from './Session.jsx';
import { stateLabel } from '../utils/content.js';

export default function ReservaDetails({ reserva }) {
  const { user } = useSession();
  return <dl className="reservation-details">
    <div><dt>Número de reserva</dt><dd>#{reserva.id}</dd></div>
    <div><dt>Sede</dt><dd>{reserva.sede || 'Sin indicar'}</dd></div>
    <div><dt>Fecha</dt><dd>{formatDate(reserva.fecha)}</dd></div>
    <div><dt>Hora</dt><dd>{formatTime(reserva.hora)}</dd></div>
    <div><dt>Personas</dt><dd>{reserva.cantidadPersonas}</dd></div>
    {user?.rol === 'admin' && <div><dt>Cliente</dt><dd>#{reserva.idCliente}</dd></div>}
    <div><dt>Estado</dt><dd><span className={`status status--${reserva.estado}`}>{stateLabel(reserva.estado)}</span></dd></div>
  </dl>;
}
