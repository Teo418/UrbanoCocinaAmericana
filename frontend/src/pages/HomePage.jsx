import { useState } from 'react';
import { business } from '../utils/content.js';
import { aboutPhoto, galleryPhotos, heroPhoto } from '../utils/media.js';
import { useReveal } from '../utils/useReveal.js';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import Gallery from '../components/Gallery.jsx';
import Icon from '../components/Icon.jsx';
import ResourceState from '../components/ResourceState.jsx';

export default function HomePage() {
  useReveal();
  const [eventsOpen, setEventsOpen] = useState(false);

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <img className="hero__image" src={heroPhoto.src} alt={heroPhoto.alt}
          width="1000" height="800" fetchPriority="high" />
        <div className="hero__content container">
          <h1 id="home-title"><span>Urbano</span>{' '}<span>Cocina Americana</span></h1>
          <p>{business.slogan}</p>
          <a className="button button--light" href="#/menu">Ver menú <Icon name="arrow" /></a>
        </div>
        <span className="hero__credit">Imagen ilustrativa</span>
      </section>
      <div className="visit-bar">
        <div className="container visit-bar__inner">
          <span><Icon name="pin" />{business.address}</span>
          <span><Icon name="clock" />{business.hours}</span>
          <a href="#/reservar">Tu mesa te espera <Icon name="arrow" /></a>
        </div>
      </div>
      <section className="section about-section" id="nosotros" tabIndex={-1} aria-labelledby="about-title">
        <div className="container about-grid">
          <figure className="about-image" data-reveal>
            <img src={aboutPhoto.src} alt={aboutPhoto.alt} width="1000" height="800" loading="lazy" />
            <figcaption>El espíritu de nuestra cocina · Imagen ilustrativa</figcaption>
          </figure>
          <div className="about-copy">
            <h2 id="about-title" data-reveal>¿Quiénes somos?</h2>
            <p className="about-lead" data-reveal>Una mesa. Mucho para compartir.</p>
            <p data-reveal>{business.about} Una invitación a sentarse, disfrutar y hacer del próximo encuentro un buen momento.</p>
            <a className="text-link" href="#/reservar" data-reveal>Vení a conocernos <Icon name="arrow" /></a>
          </div>
        </div>
      </section>
      <section className="section products-section" aria-labelledby="products-title">
        <div className="container">
          <div className="section-heading" data-reveal>
            <div><h2 id="products-title">Nuestros destacados</h2><p>Cocina americana, con todo el carácter.</p></div>
            <a className="text-link" href="#/menu">Ver carta completa <Icon name="arrow" /></a>
          </div>
          <div className="catalog-preview" data-reveal>
            <ResourceState title="La carta llega pronto" icon="clock">
              Estamos preparando los platos y sus precios para que puedas conocer nuestra propuesta online.
            </ResourceState>
            <span className="catalog-preview__soon" aria-hidden="true">Próximamente</span>
          </div>
        </div>
      </section>
      <Gallery photos={galleryPhotos} onEvents={() => setEventsOpen(true)} />
      <Dialog open={eventsOpen} onClose={() => setEventsOpen(false)} title="Próximos eventos">
        <p>Todavía no hay eventos anunciados. Las próximas fechas se van a publicar acá.</p>
        <Button variant="secondary" onClick={() => setEventsOpen(false)}>Entendido</Button>
      </Dialog>
    </>
  );
}
