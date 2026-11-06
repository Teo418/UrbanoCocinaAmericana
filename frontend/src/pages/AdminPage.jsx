import { useState } from 'react';
import {
  listProducts,
  listCategories,
  listEvents,
  listPhotos,
  getConfig,
  saveResource,
  removeResource,
  imageUrl,
} from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import {
  useNotifications,
  useErrorNotification,
} from '../components/Notifications.jsx';
import ResourceState from '../components/ResourceState.jsx';
import AdminEditor from '../components/AdminEditor.jsx';
import Field from '../components/Field.jsx';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
const load = async (options) => {
  const [products, categories, events, photos, config] = await Promise.all([
    listProducts(options),
    listCategories(options),
    listEvents(options),
    listPhotos(options),
    getConfig(options),
  ]);
  return { products, categories, events, photos, config };
};
export default function AdminPage() {
  const r = useAsyncResource(load),
    { notify } = useNotifications();
  useErrorNotification(r.error);
  const [busy, setBusy] = useState(false),
    [deleting, setDeleting] = useState(null);
  async function moderate(p, state) {
    setBusy(true);
    try {
      await saveResource('fotos', { estado: state }, p.id);
      r.reload();
      notify('Moderación guardada.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    try {
      await removeResource('fotos', deleting.id);
      setDeleting(null);
      r.reload();
      notify('Foto eliminada.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function configure(e) {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget));
    b.costoDelivery =
      b.costoDelivery === '' ? null : Math.round(Number(b.costoDelivery) * 100);
    setBusy(true);
    try {
      await saveResource('configuracion', b);
      r.reload();
      notify('Configuración guardada.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  if (r.loading) return <ResourceState loading />;
  if (r.error)
    return (
      <ResourceState
        title="No pudimos cargar administración"
        onRetry={r.reload}
      >
        {r.error.message}
      </ResourceState>
    );
  const d = r.data;
  return (
    <div className="container page">
      <h1>Administración</h1>
      <nav className="form-actions" aria-label="Gestión del local">
        <a href="#/reservas">Gestionar reservas</a>
        <a href="#/pedidos">Gestionar pedidos</a>
      </nav>
      <AdminEditor
        title="Categorías"
        resource="categorias"
        rows={d.categories}
        fields={[{ name: 'nombre', label: 'Nombre' }]}
        defaults={{ nombre: '' }}
        canDelete
        onSaved={r.reload}
      />
      <AdminEditor
        title="Productos"
        resource="productos"
        rows={d.products}
        defaults={{
          nombre: '',
          descripcion: '',
          precio: 0,
          idCategoria: d.categories[0]?.id || '',
          disponible: true,
          destacado: false,
        }}
        fields={[
          { name: 'nombre', label: 'Nombre' },
          { name: 'descripcion', label: 'Descripción' },
          {
            name: 'precio',
            label: 'Precio ($)',
            type: 'number',
            money: true,
            min: 0,
            max: 100000000,
          },
          {
            name: 'idCategoria',
            label: 'Categoría',
            options: [
              { value: '', label: 'Elegí una categoría' },
              ...d.categories.map((c) => ({ value: c.id, label: c.nombre })),
            ],
            type: 'number',
          },
          { name: 'disponible', label: 'Disponible', type: 'checkbox' },
          {
            name: 'destacado',
            label: 'Destacado en portada',
            type: 'checkbox',
          },
        ]}
        image
        onSaved={r.reload}
      />
      <AdminEditor
        title="Eventos"
        resource="eventos"
        rows={d.events}
        defaults={{
          nombre: '',
          descripcion: '',
          fecha: '',
          estado: 'borrador',
        }}
        fields={[
          { name: 'nombre', label: 'Nombre' },
          { name: 'fecha', label: 'Fecha', type: 'date' },
          { name: 'descripcion', label: 'Descripción' },
          {
            name: 'estado',
            label: 'Estado',
            options: ['borrador', 'publicado', 'cancelado'].map((s) => ({
              value: s,
              label: s,
            })),
          },
        ]}
        canDelete
        onSaved={r.reload}
      />
      <section className="admin-section">
        <h2>Moderación de fotos</h2>
        {!d.photos.length && <p>No hay fotos compartidas.</p>}
        <div className="photo-list">
          {d.photos.map((p) => (
            <article className="data-card" key={p.id}>
              <img src={imageUrl(p.imagen)} alt={p.descripcion} width="300" />
              <p>
                {p.descripcion} · Cliente #{p.idCliente} · {p.estado}
              </p>
              <div className="form-actions">
                <Button
                  disabled={busy || p.estado === 'aprobada'}
                  onClick={() => moderate(p, 'aprobada')}
                >
                  Aprobar #{p.id}
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy || p.estado === 'rechazada'}
                  onClick={() => moderate(p, 'rechazada')}
                >
                  Rechazar #{p.id}
                </Button>
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => setDeleting(p)}
                >
                  Eliminar #{p.id}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="admin-section">
        <h2>Información y delivery</h2>
        <form
          key={JSON.stringify(d.config)}
          onSubmit={configure}
          className="form-panel compact-form"
        >
          {[
            { name: 'nombre', label: 'Nombre del local' },
            { name: 'direccion', label: 'Dirección' },
            { name: 'horarios', label: 'Horarios' },
            { name: 'contacto', label: 'Contacto', optional: true },
            {
              name: 'cobertura',
              label: 'Cobertura de delivery',
              optional: true,
            },
            {
              name: 'costoDelivery',
              label: 'Costo de delivery ($, vacío lo deshabilita)',
              type: 'number',
              optional: true,
            },
          ].map((f) => (
            <Field
              key={f.name}
              name={f.name}
              label={f.label}
              type={f.type || 'text'}
              min={0}
              step={0.01}
              maxLength={500}
              required={!f.optional}
              defaultValue={
                f.name === 'costoDelivery'
                  ? d.config.costoDelivery === null
                    ? ''
                    : d.config.costoDelivery / 100
                  : (d.config[f.name] ?? '')
              }
              disabled={busy}
            />
          ))}
          <Button type="submit" busy={busy}>
            Guardar configuración
          </Button>
        </form>
      </section>
      <Dialog
        open={!!deleting}
        title="¿Eliminar la foto?"
        busy={busy}
        onClose={() => setDeleting(null)}
      >
        <p>Se eliminará el archivo y dejará de aparecer en la galería.</p>
        <Button
          variant="secondary"
          onClick={() => setDeleting(null)}
          disabled={busy}
        >
          Conservar
        </Button>
        <Button variant="danger" busy={busy} onClick={remove}>
          Eliminar
        </Button>
      </Dialog>
    </div>
  );
}
