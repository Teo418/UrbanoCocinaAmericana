import Icon from '../components/Icon.jsx';
import ReservaPanel from '../components/ReservaPanel.jsx';
import { getConfig } from '../services/siteService.js';
import { business, sedeNames } from '../utils/content.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';

export default function ReservaPage({ id }) {
  const { data: info } = useAsyncResource(getConfig);

  return (
    <div className="container page reservation-page">
      <div>
        <h1>{id ? 'Editar reserva' : 'Reservá tu mesa'}</h1>
        <ul className="facts">
          <li>
            <Icon name="pin" />
            {sedeNames(info?.sedes || business.sedes)}
          </li>
          <li>
            <Icon name="clock" />
            {info?.horarios || business.hours}
          </li>
        </ul>
        <a className="text-link" href="#/reservas">
          Ver mis reservas
        </a>
      </div>
      <ReservaPanel id={id} />
    </div>
  );
}
