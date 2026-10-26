import Icon from '../components/Icon.jsx';

export default function SetupPage({ management = false }) {
  return (
    <div className="container page pending-page">
      <a className="back-link" href="#/">Volver al inicio</a>
      <h1>{management ? 'Gestión de reservas' : 'Reservas online'}</h1>
      <p>Estamos preparando esta sección. Pronto vas a poder {management ? 'consultar y gestionar las reservas' : 'solicitar tu mesa'} desde acá.</p>
      <a className="text-link" href="#/menu">Conocer la carta <Icon name="arrow" /></a>
    </div>
  );
}
