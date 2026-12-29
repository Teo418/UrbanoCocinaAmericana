import { formatDate, formatTime } from '../utils/dates.js';
import { stateLabel } from '../utils/content.js';
import Icon from './Icon.jsx';

export default function ReservasTable({
  admin = false,
  reservas,
  onDetail,
  onDelete,
}) {
  return (
    <div className="table-wrapper">
      <table className="reservations-table" role="table">
        <caption className="sr-only">
          Reservas ordenadas de la fecha más reciente a la más antigua
        </caption>
        <thead>
          <tr>
            <th scope="col">Reserva</th>
            <th scope="col">Sede</th>
            <th scope="col">Fecha y hora</th>
            <th scope="col">Personas</th>
            {admin && <th scope="col">Cliente</th>}
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((reserva) => (
            <tr key={reserva.id}>
              <td data-label="Reserva">
                <button
                  type="button"
                  className="reservation-id"
                  onClick={() => onDetail(reserva.id)}
                  aria-label={`Ver detalle de la reserva ${reserva.id}`}
                >
                  #{reserva.id}
                </button>
              </td>
              <td data-label="Sede">{reserva.sede || 'Sin indicar'}</td>
              <td data-label="Fecha y hora">
                <div>{formatDate(reserva.fecha, { month: 'short' })}</div>
                <span className="table-time">{formatTime(reserva.hora)} h</span>
              </td>
              <td data-label="Personas">{reserva.cantidadPersonas}</td>
              {admin && <td data-label="Cliente">#{reserva.idCliente}</td>}
              <td data-label="Estado">
                <span className={`status status--${reserva.estado}`}>
                  {stateLabel(reserva.estado)}
                </span>
              </td>
              <td data-label="Acciones">
                <div className="row-actions">
                  <a
                    className="icon-button"
                    href={`#/reservas/${reserva.id}/editar`}
                    aria-label={`Editar reserva ${reserva.id}`}
                    title="Editar reserva"
                  >
                    <Icon name="edit" />
                  </a>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => onDelete(reserva)}
                    aria-label={`${admin ? 'Eliminar' : 'Cancelar'} reserva ${reserva.id}`}
                    disabled={
                      !admin &&
                      (reserva.estado === 'cancelada' ||
                        `${reserva.fecha}T${reserva.hora}` <
                          new Date()
                            .toLocaleString('sv-SE')
                            .replace(' ', 'T')
                            .slice(0, 16))
                    }
                    title={admin ? 'Eliminar reserva' : 'Cancelar reserva'}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
