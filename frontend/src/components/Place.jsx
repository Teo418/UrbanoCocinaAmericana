import { imageUrl, listPhotos } from '../services/siteService.js';
import { business, mapsUrl } from '../utils/content.js';
import { galleryPhotos } from '../utils/media.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import Gallery from './Gallery.jsx';
import Icon from './Icon.jsx';
import { useErrorNotification } from './Notifications.jsx';
import ResourceState from './ResourceState.jsx';

export default function Place({ sedes, hours, contact }) {
  const photos = useAsyncResource(listPhotos);
  useErrorNotification(photos.error);
  const shared = (photos.data || [])
    .filter((photo) => photo.estado === 'aprobada')
    .map((photo) => ({
      id: `foto-${photo.id}`,
      src: imageUrl(photo.imagen),
      alt: photo.descripcion,
      title: photo.descripcion,
    }));

  return (
    <section
      className="section place"
      id="lugar"
      tabIndex={-1}
      aria-labelledby="place-title"
    >
      <div className="container">
        <div className="place__intro">
          <div>
            <h2 id="place-title">El lugar</h2>
            <p>{business.about}</p>
          </div>
          <ul className="facts">
            {sedes.map((sede) => (
              <li key={sede.id}>
                <Icon name="pin" />
                <span>
                  <strong>{sede.nombre}</strong>
                  <br />
                  {sede.direccion}
                  <br />
                  <a href={mapsUrl(sede)} target="_blank" rel="noreferrer">
                    Cómo llegar{' '}
                    <span className="sr-only">a {sede.nombre}</span>
                  </a>
                </span>
              </li>
            ))}
            <li>
              <Icon name="clock" />
              {hours}
            </li>
            {contact && (
              <li>
                <Icon name="info" />
                {contact}
              </li>
            )}
          </ul>
        </div>
        {photos.error && (
          <ResourceState
            title="No pudimos cargar las fotos compartidas"
            onRetry={photos.reload}
          >
            {photos.error.message}
          </ResourceState>
        )}
        <Gallery photos={[...shared, ...galleryPhotos]} />
      </div>
    </section>
  );
}
