import { useState } from 'react';
import Dialog from './Dialog.jsx';
import Button from './Button.jsx';
import ResourceState from './ResourceState.jsx';
import Icon from './Icon.jsx';
import { safeImageUrl } from '../utils/format.js';

export default function Gallery({ resource, loading, reload, onEvents }) {
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [start, setStart] = useState(0);
  const photos = (resource?.data || []).filter((photo) => safeImageUrl(photo.urlImagen) && photo.estadoAprobacion === 'aprobada');
  const active = selected === null ? null : photos[selected];

  return <section className="section gallery-section" id="galeria" aria-labelledby="gallery-title">
    <div className="container">
      <div className="section-heading"><div><h2 id="gallery-title">El lugar.</h2><p>Conocé Urbano a través de nuestra galería.</p></div><Button variant="secondary" icon="calendar" onClick={onEvents}>Próximos eventos</Button></div>
      {loading ? <ResourceState loading /> : resource?.error
        ? <ResourceState title="La galería todavía no está disponible" icon="photo" onRetry={reload}>Volvé a intentarlo en unos minutos.</ResourceState>
        : photos.length === 0 ? <ResourceState title="Todavía no hay fotos publicadas" icon="photo">Las fotos del lugar aparecerán acá.</ResourceState>
          : <><div className="gallery-grid">{photos.slice(start, start + 5).map((photo, index) => <button className="gallery-photo" key={photo.id} type="button" aria-label={`Ampliar foto ${start + index + 1} de Urbano`} onClick={() => setSelected(start + index)}><img src={safeImageUrl(photo.urlImagen)} alt={photo.descripcion || `Foto ${start + index + 1} de Urbano Cocina Americana`} width="640" height="480" loading="lazy" /></button>)}</div>
            <div className="gallery-controls"><Button variant="secondary" disabled={start === 0} onClick={() => setStart(Math.max(0, start - 5))}>Anteriores</Button><span>{start + 1}–{Math.min(start + 5, photos.length)} de {photos.length}</span><Button variant="secondary" disabled={start + 5 >= photos.length} onClick={() => setStart(start + 5)}>Siguientes</Button></div></>}
      <div className="gallery-add"><Button variant="secondary" icon="plus" onClick={() => setAddOpen(true)}>Agregar fotos</Button></div>
    </div>
    <Dialog open={!!active} onClose={() => setSelected(null)} title="Una mirada a Urbano">
      {active && <><img className="lightbox-photo" src={safeImageUrl(active.urlImagen)} alt={active.descripcion || 'Foto de Urbano Cocina Americana'} /><div className="dialog__actions"><Button variant="secondary" disabled={selected === 0} onClick={() => setSelected(selected - 1)}>Anterior</Button><span>{selected + 1} / {photos.length}</span><Button variant="secondary" disabled={selected === photos.length - 1} onClick={() => setSelected(selected + 1)}>Siguiente <Icon name="chevron" /></Button></div></>}
    </Dialog>
    <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Compartí tu mirada">
      <p>La carga de fotos todavía no está habilitada. Cuando esté disponible, vas a poder compartir tus momentos en Urbano desde acá.</p><Button variant="secondary" onClick={() => setAddOpen(false)}>Entendido</Button>
    </Dialog>
  </section>;
}
