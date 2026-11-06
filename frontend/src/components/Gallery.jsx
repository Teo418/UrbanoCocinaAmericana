import { useState } from 'react';
import Dialog from './Dialog.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import ResourceState from './ResourceState.jsx';

const VISIBLE_PHOTOS = 5;

export default function Gallery({ photos, onEvents }) {
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [start, setStart] = useState(0);
  const active = selected === null ? null : photos[selected];
  const maxStart = Math.max(0, photos.length - VISIBLE_PHOTOS);

  function movePhoto(direction) {
    setSelected((current) =>
      Math.max(0, Math.min(photos.length - 1, current + direction)),
    );
  }

  return (
    <section
      className="section gallery-section"
      id="galeria"
      tabIndex={-1}
      aria-labelledby="gallery-title"
    >
      <div className="container">
        <div className="section-heading" data-reveal>
          <div>
            <h2 id="gallery-title">El lugar</h2>
            <p>Ambiente urbano. Espíritu americano.</p>
          </div>
          <Button variant="secondary" icon="calendar" onClick={onEvents}>
            Próximos eventos
          </Button>
        </div>
        <p className="gallery-note" id="gallery-note">
          Las imágenes iniciales son ilustrativas. Las fotos compartidas se
          publican después de su aprobación.
        </p>
        {photos.length ? (
          <>
            <div className="gallery-grid" aria-describedby="gallery-note">
              {photos
                .slice(start, start + VISIBLE_PHOTOS)
                .map((photo, index) => (
                  <button
                    className="gallery-photo"
                    key={photo.id}
                    type="button"
                    data-reveal
                    aria-label={`Ampliar imagen: ${photo.title}`}
                    onClick={() => setSelected(start + index)}
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width="1000"
                      height="800"
                      loading="lazy"
                    />
                    <span className="gallery-photo__caption">
                      {photo.title}
                      <Icon name="plus" size={18} />
                    </span>
                  </button>
                ))}
            </div>
            <div className="gallery-controls">
              <Button
                variant="secondary"
                disabled={start === 0}
                aria-label="Fotos anteriores"
                onClick={() => setStart(Math.max(0, start - 1))}
              >
                <Icon name="chevron" className="icon--back" />
                Anteriores
              </Button>
              <span role="status">
                {start + 1}–{Math.min(start + VISIBLE_PHOTOS, photos.length)} de{' '}
                {photos.length}
              </span>
              <Button
                variant="secondary"
                disabled={start >= maxStart}
                aria-label="Fotos siguientes"
                onClick={() => setStart(Math.min(maxStart, start + 1))}
              >
                Siguientes
                <Icon name="chevron" />
              </Button>
            </div>
          </>
        ) : (
          <ResourceState title="Todavía no hay fotos publicadas" icon="photo">
            Las próximas imágenes aparecerán acá.
          </ResourceState>
        )}
        <div className="gallery-add" data-reveal>
          <Button
            variant="secondary"
            icon="plus"
            onClick={() => setAddOpen(true)}
          >
            Agregar fotos
          </Button>
        </div>
      </div>
      <Dialog
        open={!!active}
        onClose={() => setSelected(null)}
        title="Ver imagen"
        onKeyDown={(event) => {
          if (!active) return;
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            movePhoto(-1);
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            movePhoto(1);
          }
        }}
      >
        {active && (
          <div>
            <img className="lightbox-photo" src={active.src} alt={active.alt} />
            <p className="lightbox-caption">
              {active.title}{' '}
              {active.source && (
                <>
                  ·{' '}
                  <a href={active.source} target="_blank" rel="noreferrer">
                    {active.author ? `${active.author} / ` : ''}Unsplash
                  </a>
                </>
              )}
            </p>
            <div className="dialog__actions">
              <Button
                variant="secondary"
                disabled={selected === 0}
                onClick={() => movePhoto(-1)}
              >
                <Icon name="chevron" className="icon--back" />
                Anterior
              </Button>
              <span role="status">
                {selected + 1} / {photos.length}
              </span>
              <Button
                variant="secondary"
                disabled={selected === photos.length - 1}
                onClick={() => movePhoto(1)}
              >
                Siguiente
                <Icon name="chevron" />
              </Button>
            </div>
          </div>
        )}
      </Dialog>
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Compartí tu mirada"
      >
        <p>
          Compartí una imagen con tu cuenta. Se publicará cuando el local la
          apruebe.
        </p>
        <a className="button button--primary" href="#/fotos">
          Subir una foto
        </a>
        <Button variant="secondary" onClick={() => setAddOpen(false)}>
          Entendido
        </Button>
      </Dialog>
    </section>
  );
}
