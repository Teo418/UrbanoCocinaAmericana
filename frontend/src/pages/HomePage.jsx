import Carta from '../components/Carta.jsx';
import Icon from '../components/Icon.jsx';
import Place from '../components/Place.jsx';
import ReservaPanel from '../components/ReservaPanel.jsx';
import { getConfig } from '../services/siteService.js';
import { business } from '../utils/content.js';
import { heroPhoto } from '../utils/media.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';

export default function HomePage() {
  const { data: info } = useAsyncResource(getConfig);
  const address = info?.direccion || business.address;
  const hours = info?.horarios || business.hours;

  return (
    <>
      <section className="hero gingham" aria-labelledby="home-title">
        <div className="hero__sheet container">
          <div className="hero__copy">
            <h1 id="home-title">Lo mejor de Texas con power</h1>
            <p>Ribs, tacos, steaks y burgers, para comer acá o llevarte a casa.</p>
            <div className="hero__actions">
              <a className="button button--action" href="#/menu">
                Pedir
              </a>
              <a className="button button--secondary" href="#/reservar">
                Reservar mesa
              </a>
            </div>
            <ul className="facts">
              <li>
                <Icon name="pin" />
                {address}
              </li>
              <li>
                <Icon name="clock" />
                {hours}
              </li>
            </ul>
          </div>
          <img
            className="hero__photo"
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            width={heroPhoto.width}
            height={heroPhoto.height}
            fetchPriority="high"
          />
        </div>
      </section>
      <section className="section" aria-labelledby="carta-title">
        <Carta />
      </section>
      <section className="booking" aria-labelledby="booking-title">
        <div className="container booking__grid">
          <div>
            <h2 id="booking-title">Reservá tu mesa</h2>
            <p>Elegí día, hora y cuántos son. El local te confirma la reserva.</p>
          </div>
          <ReservaPanel />
        </div>
      </section>
      <Place address={address} hours={hours} contact={info?.contacto} />
    </>
  );
}
