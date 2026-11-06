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
  canDelete = false,
  image = false,
}) {
  const [draft, setDraft] = useState(null),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [deleting, setDeleting] = useState(null);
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
      notify('Registro eliminado.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-section">
      <h2>{title}</h2>
      <Button
        onClick={() => {
          setDraft({ ...defaults });
          setFile(null);
        }}
      >
        Agregar {title.toLowerCase()}
      </Button>
      {rows.length ? (
        <ul className="admin-list">
          {rows.map((row) => (
            <li key={row.id}>
              <span>
                {row.nombre || `#${row.id}`}
                {row.estado && ` · ${row.estado}`}
                {row.disponible === false && ' · No disponible'}
              </span>
              <Button
                variant="secondary"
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
                Editar {row.nombre || row.id}
              </Button>
              {canDelete && (
                <Button variant="secondary" onClick={() => setDeleting(row)}>
                  Eliminar {row.nombre || row.id}
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay registros.</p>
      )}
      <Dialog
        open={!!draft}
        title={draft?.id ? 'Editar registro' : 'Nuevo registro'}
        busy={busy}
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form onSubmit={submit} className="compact-form">
            {fields.map((f) =>
              f.type === 'checkbox' ? (
                <label key={f.name}>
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
                label="Imagen JPG, PNG o WebP (opcional, hasta 5 MB)"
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
        title="¿Eliminar este registro?"
        busy={busy}
        onClose={() => setDeleting(null)}
      >
        <p>
          Vas a eliminar {deleting?.nombre || `#${deleting?.id}`}. Esta acción
          no se puede deshacer.
        </p>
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
      </Dialog>
    </section>
  );
}
