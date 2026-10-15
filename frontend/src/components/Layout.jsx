import { useEffect, useState } from 'react';
import Brand from './Brand.jsx';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import { business } from '../utils/content.js';

export default function Layout({ children, route }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  useEffect(() => {
    setMenuOpen(false);
    setDeliveryOpen(false);
  }, [route]);

  return (
    <>
      <a href="#contenido" className="skip-link" onClick={(event) => { event.preventDefault(); document.getElementById('contenido')?.focus(); }}>Saltar al contenido</a>
      <header className="header">
        <div className="header__inner container">
          <Brand />
          <button type="button" className="icon-button nav-toggle" aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
          <nav id="main-nav" className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label="Navegación principal" onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false); }}>
            {[['/', 'Inicio'], ['/menu', 'Menú'], ['/nosotros', 'Sobre nosotros'], ['/galeria', 'Galería']].map(([path, text]) => <a key={path} href={`#${path}`} aria-current={route === path ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{text}</a>)}
            <Button variant="secondary" onClick={() => { setMenuOpen(false); setDeliveryOpen(true); }}>Pedir delivery <Icon name="arrow" size={16} /></Button>
            <a href="#/reservar" className="button button--primary" aria-current={route === '/reservar' ? 'page' : undefined}>Reservar mesa <Icon name="arrow" size={16} /></a>
          </nav>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <div className="container footer__grid">
          <div><Brand large /><p>Lo mejor de Texas, con power.</p></div>
          <div><h2>Encontranos</h2><p>{business.address}</p><p>{business.hours}</p></div>
          <div><h2>Tu próxima visita</h2><a href="#/reservar">Reservar una mesa <Icon name="arrow" size={16} /></a><a href="#/reservas">Gestionar reservas <Icon name="arrow" size={16} /></a></div>
        </div>
        <div className="container footer__bottom"><span>© {new Date().getFullYear()} Urbano Cocina Americana</span><span>Hecho para compartir.</span></div>
      </footer>
      <Dialog open={deliveryOpen} onClose={() => setDeliveryOpen(false)} title="Delivery">
        <p>Los pedidos online todavía no están disponibles. Mientras tanto, podés reservar una mesa para visitarnos.</p>
        <a href="#/reservar" className="button button--primary" onClick={() => setDeliveryOpen(false)}>Reservar mesa <Icon name="arrow" /></a>
      </Dialog>
    </>
  );
}
