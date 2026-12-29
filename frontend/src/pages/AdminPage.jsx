import { useRef, useState } from 'react';
import {
  listProducts,
  listCategories,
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
  const [products, categories, photos, config] = await Promise.all([
    listProducts(options),
    listCategories(options),
    listPhotos(options),
    getConfig(options),
  ]);
  return { products, categories, photos, config };
};
export default function AdminPage() {
  const r = useAsyncResource(load),
    { notify } = useNotifications();
  useErrorNotification(r.error);
  const [busy, setBusy] = useState(false),
    [deleting, setDeleting] = useState(null),
    [tab, setTab] = useState('productos');
  async function moderate(p, state) {
    setBusy(true);
    try {
      await saveResource('fotos', { estado: state }, p.id);
      r.reload();
      notify('Foto actualizada.');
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
      notify('Datos guardados.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  // Al recargar después de guardar se conserva la pantalla y la pestaña.
  const latest = useRef(null);
  if (r.data) latest.current = r.data;
  const d = latest.current;
  if (r.error || !d)
    return (
      <div className="container page">
        <h1>Administración</h1>
        {r.error ? (
          <ResourceState
            title="No pudimos cargar administración"
            onRetry={r.reload}
          >
            {r.error.message}
          </ResourceState>
        ) : (
          <ResourceState loading />
        )}
      </div>
    );
  const pending = d.photos.filter((p) => p.estado === 'pendiente').length;
  return (
    <div className="container page">
      <h1>Administración</h1>
      <nav className="admin-links" aria-label="Gestión del local">
        <a className="button button--primary" href="#/pedidos">
          Ver pedidos
        </a>
        <a className="button button--primary" href="#/reservas">
          Ver reservas
        </a>
      </nav>
      <div className="categories" role="group" aria-label="Qué querés editar">
        {[
          ['productos', 'Platos'],
          ['categorias', 'Categorías'],
          ['fotos', pending ? `Fotos (${pending} sin revisar)` : 'Fotos'],
          ['sedes', 'Sedes'],
          ['local', 'Datos del local'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'categorias' && <AdminEditor
        title="Categorías"
        singular="categoría"
        resource="categorias"
        rows={d.categories}
        fields={[{ name: 'nombre', label: 'Nombre' }]}
        defaults={{ nombre: '' }}
        canDelete
        onSaved={r.reload}
      />}
      {tab === 'productos' && <AdminEditor
        title="Platos"
        singular="plato"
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
      />}
      {tab === 'fotos' && <section className="admin-section">
        <h2>Fotos de clientes</h2>
        {!d.photos.length && <p>Todavía nadie compartió fotos.</p>}
        <div className="photo-list">
          {d.photos.map((p) => (
            <article key={p.id}>
              <img src={imageUrl(p.imagen)} alt={p.descripcion} width="300" />
              <p>
                {p.descripcion}, cliente #{p.idCliente}{' '}
                <span className={`status status--${p.estado}`}>{p.estado}</span>
              </p>
              <div className="form-actions">
                <Button
                  disabled={busy || p.estado === 'aprobada'}
                  onClick={() => moderate(p, 'aprobada')}
                >
                  Aprobar<span className="sr-only"> foto #{p.id}</span>
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy || p.estado === 'rechazada'}
                  onClick={() => moderate(p, 'rechazada')}
                >
                  Rechazar<span className="sr-only"> foto #{p.id}</span>
                </Button>
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => setDeleting(p)}
                >
                  Eliminar<span className="sr-only"> foto #{p.id}</span>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>}
      {tab === 'sedes' && <AdminEditor
        title="Sedes"
        singular="sede"
        resource="sedes"
        rows={d.config.sedes}
        fields={[
          { name: 'nombre', label: 'Nombre o barrio', maxLength: 200 },
          { name: 'direccion', label: 'Dirección', maxLength: 500 },
        ]}
        defaults={{ nombre: '', direccion: '' }}
        canDelete
        onSaved={r.reload}
      />}
      {tab === 'local' && <section className="admin-section admin-section--centered">
        <h2>Datos del local</h2>
        <form
          key={JSON.stringify(d.config)}
          onSubmit={configure}
          className="panel compact-form"
        >
          {[
            { name: 'nombre', label: 'Nombre del local' },
            { name: 'horarios', label: 'Horarios' },
            { name: 'contacto', label: 'Contacto', optional: true },
            {
              name: 'happyHour',
              label: 'Happy hour 2x1',
              hint: 'Días, horario y tragos. Dejalo vacío para no mostrarlo.',
              optional: true,
            },
            {
              name: 'cobertura',
              label: 'Cobertura de delivery',
              optional: true,
            },
            {
              name: 'costoDelivery',
              label: 'Costo de delivery ($)',
              hint: 'Dejalo vacío para no ofrecer delivery.',
              type: 'number',
              optional: true,
            },
          ].map((f) => (
            <Field
              key={f.name}
              name={f.name}
              label={f.label}
              hint={f.hint}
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
            Guardar datos
          </Button>
        </form>
      </section>}
      <Dialog
        open={!!deleting}
        title="¿Eliminar la foto?"
        busy={busy}
        onClose={() => setDeleting(null)}
      >
        <p>Se eliminará el archivo y dejará de aparecer en la galería.</p>
        <div className="dialog__actions">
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
        </div>
      </Dialog>
    </div>
  );
}
