import { useEffect, useLayoutEffect, useRef } from 'react';
import DemoBanner from '../demo/DemoBanner.jsx';
import { isDemo } from '../demo/mode.js';
import { getConfig } from '../services/siteService.js';
import { business } from '../utils/content.js';
import { galleryPhotos } from '../utils/media.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useTheme } from '../utils/useTheme.js';
import Brand from './Brand.jsx';
import { useCart } from './Cart.jsx';
import Icon from './Icon.jsx';
import { AccountLinks } from './Session.jsx';

const titles = {
  '/menu': 'La carta',
  '/nosotros': 'El lugar',
  '/galeria': 'El lugar',
  '/carrito': 'Tu pedido',
  '/ingresar': 'Ingresar',
  '/pedidos': 'Pedidos',
  '/fotos': 'Mis fotos',
  '/admin': 'Administración',
  '/reservar': 'Reservar mesa',
  '/reservas': 'Reservas',
};

const isPlace = (route) => route === '/nosotros' || route === '/galeria';

function focusContent(route = '/') {
  const target = document.getElementById(
    isPlace(route) ? 'lugar' : 'contenido',
  );
  target?.focus({ preventScroll: true });
  target?.scrollIntoView?.({ block: 'start' });
}

export default function Layout({ children, route }) {
  const config = useAsyncResource(getConfig);
  const info = config.data;
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const header = useRef(null);
  const previousRoute = useRef(route);

  useLayoutEffect(() => {
    const element = header.current;
    const rootStyle = document.documentElement.style;
    const updateOffset = () => {
      rootStyle.setProperty(
        '--header-offset',
        `${Math.ceil(element.getBoundingClientRect().height)}px`,
      );
    };
    updateOffset();
    const observer = window.ResizeObserver
      ? new ResizeObserver(updateOffset)
      : null;
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      rootStyle.removeProperty('--header-offset');
    };
  }, []);

  useEffect(() => {
    config.reload();
    if (isPlace(route) || previousRoute.current !== route) focusContent(route);
    previousRoute.current = route;
    const pageTitle = /^\/reservas\/\d+\/editar$/.test(route)
      ? 'Editar reserva'
      : titles[route.split('?')[0]];
    document.title = pageTitle
      ? `${pageTitle} · ${business.name}`
      : business.name;
  }, [route]);

  // Tocar el enlace de la sección actual vuelve a llevar a su comienzo.
  function link(path) {
    return {
      href: `#${path}`,
      'aria-current': route === path ? 'page' : undefined,
      onClick: (event) => {
        if (route !== path) return;
        event.preventDefault();
        focusContent(route);
      },
    };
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
      <header ref={header} className="header">
        <div className="header__inner container">
          <Brand />
          <nav className="nav" aria-label="Navegación principal">
            <a {...link('/menu')}>Carta</a>
            <a {...link('/reservar')}>Reservar</a>
          </nav>
          <div className="header__tools">
            <a
              {...link('/carrito')}
              className={`tool ${count ? 'tool--active' : ''}`}
            >
              <Icon name="bag" />
              <span className="tool__label">Carrito</span>
              {count > 0 && (
                <span className="tool__count">
                  {count}
                  <span className="sr-only"> en tu pedido</span>
                </span>
              )}
            </a>
            <AccountLinks />
            <button
              type="button"
              className="tool"
              aria-label={
                theme === 'dark' ? 'Usar modo claro' : 'Usar modo oscuro'
              }
              title={theme === 'dark' ? 'Usar modo claro' : 'Usar modo oscuro'}
              onClick={toggleTheme}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
          </div>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <footer className="footer">
        <div className="container footer__grid">
          <Brand />
          <address>
            {(info?.sedes || business.sedes).map((sede) => (
              <span key={sede.id}>
                {sede.nombre}: {sede.direccion}
              </span>
            ))}
            {info?.horarios || business.hours}
            {info?.contacto && (
              <>
                <br />
                {info.contacto}
              </>
            )}
          </address>
          <nav aria-label="Enlaces del pie">
            <a href="#/menu">La carta</a>
            <a href="#/reservar">Reservar mesa</a>
            <a href="#/pedidos">Mis pedidos</a>
            <a href="#/reservas">Mis reservas</a>
          </nav>
          <details className="photo-credits">
            <summary>Créditos de imágenes</summary>
            <p>
              Los platos son de la carta del local. Las fotos del salón son
              ilustrativas y no lo representan:
            </p>
            <ul>
              {galleryPhotos.map((photo) => (
                <li key={photo.id}>
                  <a href={photo.source} target="_blank" rel="noreferrer">
                    {photo.title}, Unsplash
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
