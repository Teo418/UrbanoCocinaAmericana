import Gallery from './Gallery.jsx';
import ResourceState from './ResourceState.jsx';
import { listPhotos, imageUrl } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { galleryPhotos } from '../utils/media.js';
import { useErrorNotification } from './Notifications.jsx';
export default function LiveGallery({ onEvents }) {
  const r = useAsyncResource(listPhotos);
  useErrorNotification(r.error);
  return (
    <>
      {r.loading && <ResourceState loading />}
      {r.error && (
        <ResourceState
          title="No pudimos cargar las fotos compartidas"
          onRetry={r.reload}
        >
          {r.error.message}
        </ResourceState>
      )}
      <Gallery
        photos={[
          ...galleryPhotos,
          ...(r.data || [])
            .filter((p) => p.estado === 'aprobada')
            .map((p) => ({
              id: `foto-${p.id}`,
              src: imageUrl(p.imagen),
              alt: p.descripcion,
              title: p.descripcion,
            })),
        ]}
        onEvents={onEvents}
      />
    </>
  );
}
