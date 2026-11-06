import { useState } from 'react';
import { myPhotos, uploadImage, imageUrl } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import {
  useNotifications,
  useErrorNotification,
} from '../components/Notifications.jsx';
import Field from '../components/Field.jsx';
import Button from '../components/Button.jsx';
import ResourceState from '../components/ResourceState.jsx';
export default function PhotosPage() {
  const r = useAsyncResource(myPhotos),
    { notify } = useNotifications();
  useErrorNotification(r.error);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget,
      b = new FormData(form),
      file = b.get('imagen');
    if (file.size > 5 * 1024 * 1024) {
      notify('La imagen debe pesar hasta 5 MB.', 'error');
      return;
    }
    setBusy(true);
    try {
      await uploadImage('fotos', file, b.get('descripcion'));
      form.reset();
      r.reload();
      notify('Foto recibida. Queda pendiente de aprobación.');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <h1>Mis fotos</h1>
      <form className="form-panel compact-form" onSubmit={submit}>
        <Field
          label="Imagen JPG, PNG o WebP (hasta 5 MB)"
          name="imagen"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          disabled={busy}
        />
        <Field
          label="Descripción de la imagen"
          name="descripcion"
          required
          maxLength={500}
          disabled={busy}
        />
        <Button type="submit" busy={busy}>
          Enviar para aprobación
        </Button>
      </form>
      {r.loading ? (
        <ResourceState loading />
      ) : r.error ? (
        <ResourceState
          title="No pudimos consultar tus fotos"
          onRetry={r.reload}
        >
          {r.error.message}
        </ResourceState>
      ) : !r.data.length ? (
        <p>Todavía no subiste fotos.</p>
      ) : (
        <div className="photo-list">
          {r.data.map((p) => (
            <figure className="data-card" key={p.id}>
              <img src={imageUrl(p.imagen)} alt={p.descripcion} width="300" />
              <figcaption>
                {p.descripcion} · {p.estado}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
