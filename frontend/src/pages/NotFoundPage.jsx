import Icon from '../components/Icon.jsx';

export default function NotFoundPage() {
  return <div className="container page not-found"><h1>No encontramos esta página.</h1><p>Podés volver al inicio o reservar tu próxima visita.</p><a className="button button--primary" href="#/">Volver al inicio <Icon name="arrow" /></a></div>;
}
