import { useState } from 'react';
import {
  saveResource,
  removeResource,
  uploadImage,
} from '../services/siteService.js';
import { useNotifications } from './Notifications.jsx';
import Field from './Field.jsx';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';
export default function AdminEditor({
  resource,
  rows,
  fields,
  defaults,
  onSaved,
  title,
  singular,
  canDelete = false,
  image = false,
}) {
  const [draft, setDraft] = useState(null),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [deleting, setDeleting] = useState(null),
    [search, setSearch] = useState('');
  const visible = rows.filter((row) =>
    (row.nombre || '').toLowerCase().includes(search.trim().toLowerCase()),
  );
  const { notify } = useNotifications();
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const saved = await saveResource(
        resource,
        Object.fromEntries(
          fields.map((f) => [
            f.name,
            f.type === 'number'
              ? draft[f.name] === '' && f.nullable
                ? null
                : Math.round(Number(draft[f.name]) * (f.money ? 100 : 1))
              : f.type === 'checkbox'
                ? !!draft[f.name]
                : draft[f.name],
          ]),
        ),
        draft.id,
      );
      if (file) {
        try {
          await uploadImage(`${resource}/${saved.id}/imagen`, file);
        } catch (error) {
          setDraft({ ...draft, id: saved.id });
          onSaved();
          notify(
            `Los datos se guardaron, pero la imagen falló: ${error.message}`,
            'error',
          );
          return;
        }
      }
      setDraft(null);
      setFile(null);
      onSaved();
      notify('Cambios guardados.');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    try {
      await removeResource(resource, deleting.id);
      setDeleting(null);
      onSaved();
      notify('Eliminado.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-section">
      <div className="page-heading">
        <h2>{title}</h2>
        <Button
          onClick={() => {
            setDraft({ ...defaults });
            setFile(null);
          }}
        >
          Agregar {singular}
        </Button>
      </div>
      {rows.length > 10 && (
        <Field
          label={`Buscar ${singular}`}
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}
      {visible.length ? (
        <ul className="admin-list">
          {visible.map((row) => (
            <li key={row.id}>
              <span>
                {row.nombre || `#${row.id}`}{' '}
                {row.disponible === false && (
                  <span className="status">No disponible</span>
                )}
              </span>
              <Button
                variant="secondary"
                aria-label={`Editar ${row.nombre || row.id}`}
                onClick={() => {
                  setDraft({
                    ...row,
                    ...Object.fromEntries(
                      fields
                        .filter((f) => f.money)
                        .map((f) => [f.name, row[f.name] / 100]),
                    ),
                  });
                  setFile(null);
                }}
              >
                Editar
              </Button>
              {canDelete && (
                <Button
                  variant="secondary"
                  aria-label={`Eliminar ${row.nombre || row.id}`}
                  onClick={() => setDeleting(row)}
                >
                  Eliminar
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {rows.length ? 'No hay resultados con ese nombre.' : 'Todavía no hay nada cargado.'}
        </p>
      )}
      <Dialog
        open={!!draft}
        title={`${draft?.id ? 'Editar' : 'Agregar'} ${singular}`}
        busy={busy}
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form onSubmit={submit} className="compact-form">
            {fields.map((f) =>
              f.type === 'checkbox' ? (
                <label key={f.name} className="checkbox">
                  <input
                    type="checkbox"
                    checked={!!draft[f.name]}
                    disabled={busy}
                    onChange={(e) =>
                      setDraft({ ...draft, [f.name]: e.target.checked })
                    }
                  />{' '}
                  {f.label}
                </label>
              ) : (
                <Field
                  key={f.name}
                  label={f.label}
                  type={f.type || 'text'}
                  required={!f.optional}
                  min={f.min}
                  max={f.max}
                  step={f.type === 'number' ? (f.money ? 0.01 : 1) : undefined}
                  maxLength={f.maxLength || 2000}
                  value={draft[f.name] ?? ''}
                  disabled={busy}
                  onChange={(e) =>
                    setDraft({ ...draft, [f.name]: e.target.value })
                  }
                >
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Field>
              ),
            )}
            {image && (
              <Field
                label="Foto (opcional)"
                hint="JPG, PNG o WebP de hasta 5 MB."
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={(e) => setFile(e.target.files[0])}
              />
            )}
            <Button type="submit" busy={busy}>
              Guardar
            </Button>
          </form>
        )}
      </Dialog>
      <Dialog
        open={!!deleting}
        title={`¿Eliminar ${singular}?`}
        busy={busy}
        onClose={() => setDeleting(null)}
      >
        <p>
          Vas a eliminar {deleting?.nombre || `#${deleting?.id}`}. Esta acción
          no se puede deshacer.
        </p>
        <div className="dialog__actions">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => setDeleting(null)}
          >
            Conservar
          </Button>
          <Button variant="danger" busy={busy} onClick={remove}>
            Eliminar
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
