import Icon from '../components/Icon.jsx';
import ResourceState from '../components/ResourceState.jsx';

export default function MenuPage() {
  return (
    <div className="container page">
      <a className="back-link" href="#/">Volver al inicio</a>
      <div className="page-heading"><h1>La carta</h1><p>Cocina americana para compartir.</p></div>
      <div className="catalog-preview">
        <ResourceState title="La carta llega pronto" icon="clock">
          Los platos y sus precios todavía no están publicados. Volvé a visitarnos pronto.
        </ResourceState>
      </div>
      <a className="text-link" href="#/nosotros">Conocé nuestra propuesta <Icon name="arrow" /></a>
    </div>
  );
}
