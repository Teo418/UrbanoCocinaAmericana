import { useEffect, useState } from 'react';
import heroImage from '../assets/ambiente-bbq.png';
import { business } from '../utils/content.js';
import { formatDate, formatTime } from '../utils/dates.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useReveal } from '../utils/useReveal.js';
import { getHomeContent } from '../services/catalogoService.js';
import { useNotifications } from '../components/Notifications.jsx';
import Icon from '../components/Icon.jsx';
import ResourceState from '../components/ResourceState.jsx';
import ProductList from '../components/ProductList.jsx';
import Gallery from '../components/Gallery.jsx';
import Dialog from '../components/Dialog.jsx';

export default function HomePage({ section }) {
  useReveal();
  const { data, loading, reload } = useAsyncResource(getHomeContent);
  const { notify } = useNotifications();
  const [eventsOpen, setEventsOpen] = useState(false);

  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView();
  }, [section]);

  useEffect(() => {
    if (data && Object.values(data).some((resource) => resource.error)) {
      notify('Parte del contenido no está disponible por el momento. Podés reintentar desde cada sección.', 'error');
    }
  }, [data, notify]);

  return <>
    <section className="hero" aria-labelledby="home-title">
      <img className="hero__image" src={heroImage} alt="Ambientación ilustrativa de cocina americana: hamburguesa y barbecue sobre una mesa oscura" width="1672" height="941" fetchPriority="high" />
      <div className="hero__content container"><h1 id="home-title">Urbano<br />Cocina Americana</h1><p>{business.slogan}</p><a className="button button--primary" href="#/menu">Ver menú <Icon name="arrow" /></a></div>
      <span className="hero__credit">Imagen ilustrativa</span>
    </section>
    <div className="visit-bar"><div className="container visit-bar__inner"><span><Icon name="pin" />{business.address}</span><span><Icon name="clock" />Todos los días · 12:00 a 00:00</span><a href="#/reservar">Tu mesa te espera <Icon name="arrow" /></a></div></div>
    <section className="section about-section" id="nosotros" aria-labelledby="about-title">
      <div className="container about-grid">
        <figure className="about-image"><img src={heroImage} alt="Detalle ilustrativo de barbecue y cocina americana" width="1672" height="941" loading="lazy" /><figcaption>El espíritu de nuestra cocina · Imagen ilustrativa</figcaption></figure>
        <div className="about-copy"><h2 id="about-title">¿Quiénes somos?</h2><p className="about-lead">Una mesa.<br />Mucho para compartir.</p><p>{business.about}</p><a className="text-link" href="#/reservar">Vení a conocernos <Icon name="arrow" /></a></div>
      </div>
    </section>
    <section className="section products-section" id="menu" aria-labelledby="products-title"><div className="container">
      <div className="section-heading"><div><h2 id="products-title">Nuestra cocina.</h2><p>Descubrí lo que tenemos para vos.</p></div><a className="text-link" href="#/menu">Ver carta completa <Icon name="arrow" /></a></div>
      {loading ? <ResourceState loading /> : data?.productos.error
        ? <ResourceState title="La carta todavía no está disponible" onRetry={reload}>Estamos preparando el menú online. Podés reservar tu mesa para visitarnos.</ResourceState>
        : data?.productos.data.length ? <ProductList products={data.productos.data.slice(0, 4)} />
          : <ResourceState title="Pronto, nuestra carta acá">Todavía no hay platos publicados.</ResourceState>}
    </div></section>
    <Gallery resource={data?.fotos} loading={loading} reload={reload} onEvents={() => setEventsOpen(true)} />
    <section className="booking-band"><div className="container booking-band__inner"><div><h2>Hacete un lugar.</h2><p>Elegí el día. Nosotros recibimos tu reserva.</p></div><a className="button button--primary" href="#/reservar">Reservar mesa <Icon name="arrow" /></a></div></section>
    <Dialog open={eventsOpen} onClose={() => setEventsOpen(false)} title="Próximos eventos">
      {loading ? <ResourceState loading /> : data?.eventos.error
        ? <ResourceState compact title="No podemos consultar los eventos" onRetry={reload}>Volvé a intentarlo más tarde.</ResourceState>
        : data?.eventos.data.length ? <ul className="events-list">{data.eventos.data.map((event) => <li key={event.id}><h3>{event.nombre}</h3><p>{formatDate(event.fecha)}{event.hora && ` · ${formatTime(event.hora)}`}</p><p>{event.descripcion}</p></li>)}</ul>
          : <ResourceState compact title="No hay eventos anunciados">Las próximas fechas se van a publicar acá.</ResourceState>}
    </Dialog>
  </>;
}
