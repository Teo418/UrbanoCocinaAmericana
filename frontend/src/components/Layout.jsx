import DemoBanner from '../demo/DemoBanner.jsx';
import { isDemo } from '../demo/mode.js';
import { AccountLinks } from './Session.jsx';
import { getConfig } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import { business } from '../utils/content.js';
import { galleryPhotos } from '../utils/media.js';

const links = [
  ['/', 'Inicio'],
  ['/menu', 'Menú'],
  ['/nosotros', 'Sobre nosotros'],
  ['/galeria', 'Galería'],
];

function focusContent(route = '/') {
  const section =
    route === '/nosotros'
      ? 'nosotros'
      : route === '/galeria'
        ? 'galeria'
        : null;
  const target = document.getElementById(section || 'contenido');
  target?.focus({ preventScroll: true });
  target?.scrollIntoView?.({ block: 'start' });
}

export default function Layout({ children, route }) {
  const config = useAsyncResource(getConfig);
  const info = config.data;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const header = useRef(null);
  const previousRoute = useRef(route);

  useLayoutEffect(() => {
    const element = header.current;
    const rootStyle = document.documentElement.style;
    const previousOffset = rootStyle.getPropertyValue('--header-offset');
    const updateOffset = () => {
      rootStyle.setProperty(
        '--header-offset',
        `${Math.ceil(element.getBoundingClientRect().height) + 8}px`,
      );
    };
    updateOffset();
    const observer = window.ResizeObserver
      ? new ResizeObserver(updateOffset)
      : null;
    observer?.observe(element);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
      if (previousOffset)
        rootStyle.setProperty('--header-offset', previousOffset);
      else rootStyle.removeProperty('--header-offset');
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    config.reload();

    const section =
      route === '/nosotros'
        ? 'nosotros'
        : route === '/galeria'
          ? 'galeria'
          : null;
    if (section || previousRoute.current !== route) {
      focusContent(route);
    }
    previousRoute.current = route;
    const pageTitle =
      links.find(([path]) => path === route)?.[1] ||
      (route === '/reservar'
        ? 'Reservar mesa'
        : route === '/reservas'
          ? 'Reservas'
          : /^\/reservas\/\d+\/editar$/.test(route)
            ? 'Editar reserva'
            : null);
    document.title = pageTitle
      ? `${pageTitle} · ${business.name}`
      : business.name;
  }, [route]);

  function closeMenuOnEscape(event) {
    if (event.key !== 'Escape' || !menuOpen) return;
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  return (
    <>
      <a
        href="#contenido"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          focusContent();
        }}
      >
        Saltar al contenido
      </a>
      {isDemo() && <DemoBanner />}
      <header ref={header} className="header" onKeyDown={closeMenuOnEscape}>
        <div className="header__inner container">
          <Brand />
          <button
            ref={menuButton}
            type="button"
            className="icon-button nav-toggle"
            aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
          <nav
            id="main-nav"
            className={`nav ${menuOpen ? 'nav--open' : ''}`}
            aria-label="Navegación principal"
          >
            {links.map(([path, text]) => (
              <a
                key={path}
                href={`#${path}`}
                aria-current={route === path ? 'page' : undefined}
                onClick={(event) => {
                  setMenuOpen(false);
                  if (route === path) {
                    event.preventDefault();
                    focusContent(route);
                  }
                }}
              >
                {text}
              </a>
            ))}
          </nav>
          <div className="header__actions">
            <a className="button button--primary" href="#/carrito">
              Pedir delivery <Icon name="arrow" size={16} />
            </a>
            <a
              href="#/reservar"
              className="button button--primary"
              aria-current={route === '/reservar' ? 'page' : undefined}
            >
              Reservar mesa <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
      </header>
      <AccountLinks />
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <footer className="footer">
        <div className="container footer__grid">
          <div>
            <Brand large />
            <p>{business.slogan}</p>
          </div>
          <div>
            <h2>Información</h2>
            <p>{info?.direccion || business.address}</p>
            <p>{info?.horarios || business.hours}</p>
            {info?.contacto && <p>{info.contacto}</p>}
          </div>
          <div>
            <h2>Tu próxima visita</h2>
            <a href="#/reservar">
              Reservar una mesa <Icon name="arrow" size={16} />
            </a>
            <a href="#/reservas">
              Gestionar reservas <Icon name="arrow" size={16} />
            </a>
            <a href="#/menu">
              Conocer la carta <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
        <div className="container footer__bottom">
          <span>
            © {new Date().getFullYear()} {business.name}
          </span>
          <details className="photo-credits">
            <summary>Créditos de imágenes</summary>
            <p>
              Fotografías ilustrativas de ambientes y cocina; no representan al
              local ni sus productos.
            </p>
            <ul>
              {galleryPhotos.map((photo) => (
                <li key={photo.id}>
                  <a href={photo.source} target="_blank" rel="noreferrer">
                    {photo.title} · {photo.author ? `${photo.author} / ` : ''}
                    Unsplash
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="https://unsplash.com/license"
              target="_blank"
              rel="noreferrer"
            >
              Licencia Unsplash
            </a>
          </details>
        </div>
      </footer>
    </>
  );
}
