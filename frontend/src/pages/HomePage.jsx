import { getConfig } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import CatalogPreview from '../components/CatalogPreview.jsx';
import EventsContent from '../components/EventsContent.jsx';
import LiveGallery from '../components/LiveGallery.jsx';
import { useState } from 'react';
import { business } from '../utils/content.js';
import { aboutPhoto, heroPhoto } from '../utils/media.js';
import { useReveal } from '../utils/useReveal.js';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import Icon from '../components/Icon.jsx';

export default function HomePage() {
  useReveal();
  const { data: info } = useAsyncResource(getConfig);
  const [eventsOpen, setEventsOpen] = useState(false);

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <img
          className="hero__image"
          src={heroPhoto.src}
          alt={heroPhoto.alt}
          width="1000"
          height="800"
          fetchPriority="high"
        />
        <div className="hero__content container">
          <h1 id="home-title">
            <span>Urbano</span> <span>Cocina Americana</span>
          </h1>
          <p>{business.slogan}</p>
          <a className="button button--light" href="#/menu">
            Ver menú <Icon name="arrow" />
          </a>
        </div>
        <span className="hero__credit">Imagen ilustrativa</span>
      </section>
      <div className="visit-bar">
        <div className="container visit-bar__inner">
          <span>
            <Icon name="pin" />
            {info?.direccion || business.address}
          </span>
          <span>
            <Icon name="clock" />
            {info?.horarios || business.hours}
          </span>
          <a href="#/reservar">
            Tu mesa te espera <Icon name="arrow" />
          </a>
        </div>
      </div>
      <section
        className="section about-section"
        id="nosotros"
        tabIndex={-1}
        aria-labelledby="about-title"
      >
        <div className="container about-grid">
          <figure className="about-image" data-reveal>
            <img
              src={aboutPhoto.src}
              alt={aboutPhoto.alt}
              width="1000"
              height="800"
              loading="lazy"
            />
            <figcaption>
              El espíritu de nuestra cocina · Imagen ilustrativa
            </figcaption>
          </figure>
          <div className="about-copy">
            <h2 id="about-title" data-reveal>
              ¿Quiénes somos?
            </h2>
            <p className="about-lead" data-reveal>
              Una mesa. Mucho para compartir.
            </p>
            <p data-reveal>
              {business.about} Una invitación a sentarse, disfrutar y hacer del
              próximo encuentro un buen momento.
            </p>
            <a className="text-link" href="#/reservar" data-reveal>
              Vení a conocernos <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>
      <section
        className="section products-section"
        aria-labelledby="products-title"
      >
        <div className="container">
          <div className="section-heading" data-reveal>
            <div>
              <h2 id="products-title">Nuestros destacados</h2>
              <p>Cocina americana, con todo el carácter.</p>
            </div>
            <a className="text-link" href="#/menu">
              Ver carta completa <Icon name="arrow" />
            </a>
          </div>
          <CatalogPreview />
        </div>
      </section>
      <LiveGallery onEvents={() => setEventsOpen(true)} />
      <Dialog
        open={eventsOpen}
        onClose={() => setEventsOpen(false)}
        title="Próximos eventos"
      >
        <EventsContent />
        <Button variant="secondary" onClick={() => setEventsOpen(false)}>
          Entendido
        </Button>
      </Dialog>
    </>
  );
}
