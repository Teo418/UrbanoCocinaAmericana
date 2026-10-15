import { formatDate, formatTime } from '../utils/dates.js';
import { stateLabel } from '../utils/content.js';

export default function ReservaDetails({ reserva }) {
  return <dl className="reservation-details">
    <div><dt>Número de reserva</dt><dd>#{reserva.id}</dd></div>
    <div><dt>Fecha</dt><dd>{formatDate(reserva.fecha)}</dd></div>
    <div><dt>Hora</dt><dd>{formatTime(reserva.hora)}</dd></div>
    <div><dt>Personas</dt><dd>{reserva.cantidadPersonas}</dd></div>
    <div><dt>Cliente</dt><dd>#{reserva.idCliente}</dd></div>
    <div><dt>Estado</dt><dd><span className={`status status--${reserva.estado}`}>{stateLabel(reserva.estado)}</span></dd></div>
  </dl>;
}
