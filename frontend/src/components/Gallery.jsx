import { useRef, useState } from 'react';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';

export default function Gallery({ photos }) {
  const [selected, setSelected] = useState(null);
  const strip = useRef(null);
  const active = selected === null ? null : photos[selected];

  function movePhoto(direction) {
    setSelected((current) =>
      Math.max(0, Math.min(photos.length - 1, current + direction)),
    );
  }

  function scroll(direction) {
    const element = strip.current;
    element.scrollBy?.({ left: direction * element.clientWidth * 0.8 });
  }

  return (
    <div className="gallery">
      <ul ref={strip} className="gallery__strip">
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              aria-label={`Ampliar foto: ${photo.title}`}
              onClick={() => setSelected(index)}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width="1000"
                height="800"
                loading="lazy"
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="gallery__controls">
        <button
          type="button"
          className="icon-button"
          aria-label="Fotos anteriores"
          onClick={() => scroll(-1)}
        >
          <Icon name="chevron" className="icon--back" />
        </button>
        <a className="button button--secondary" href="#/fotos">
          Agregar fotos
        </a>
        <button
          type="button"
          className="icon-button"
          aria-label="Fotos siguientes"
          onClick={() => scroll(1)}
        >
          <Icon name="chevron" />
        </button>
      </div>
      <p className="gallery__note">
        Las fotos del salón son ilustrativas. Si comiste acá, sumá la tuya: se
        publica cuando el local la aprueba.
      </p>
      <Dialog
        open={!!active}
        onClose={() => setSelected(null)}
        title={active?.title || 'Foto'}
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
          <>
            <img className="lightbox-photo" src={active.src} alt={active.alt} />
            <div className="dialog__actions dialog__actions--spread">
              <Button
                variant="secondary"
                disabled={selected === 0}
                onClick={() => movePhoto(-1)}
              >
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
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
