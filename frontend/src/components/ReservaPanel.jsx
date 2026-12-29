import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createReserva,
  getReserva,
  updateReserva,
} from '../services/reservasService.js';
import { clearDraft } from '../utils/reservaDraft.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import { useErrorNotification, useNotifications } from './Notifications.jsx';
import ReservaDetails from './ReservaDetails.jsx';
import ReservaForm from './ReservaForm.jsx';
import ResourceState from './ResourceState.jsx';

function EditReserva({ id, save, busy }) {
  const loader = useCallback((options) => getReserva(id, options), [id]);
  const { data, loading, error, reload } = useAsyncResource(loader);
  useErrorNotification(error);

  if (loading) return <ResourceState loading />;
  if (error) {
    return (
      <ResourceState
        title={
          error.status === 404
            ? 'Esta reserva ya no existe'
            : 'No pudimos cargar la reserva'
        }
        onRetry={reload}
      >
        {error.message}
      </ResourceState>
    );
  }

  return (
    <ReservaForm
      key={data.id}
      initialValues={data}
      onSubmit={save}
      busy={busy}
    />
  );
}

// Formulario y confirmación. Se usa en la portada, en /reservar y al editar.
export default function ReservaPanel({ id }) {
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);
  const saving = useRef(false);
  const { notify } = useNotifications();
  const successHeading = useRef(null);
  const panel = useRef(null);
  const previousSaved = useRef(false);

  useEffect(() => {
    if (saved) successHeading.current?.focus();
    else if (previousSaved.current)
      panel.current?.querySelector('select, input')?.focus();
    previousSaved.current = !!saved;
  }, [saved]);

  async function save(values) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      const result = id
        ? await updateReserva(id, values)
        : await createReserva(values);
      if (!id) clearDraft();
      setSaved(result);
      notify(
        id
          ? 'Los cambios se guardaron correctamente.'
          : 'Recibimos tu solicitud de reserva.',
      );
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <section
      ref={panel}
      className="panel"
      aria-label={id ? 'Editar reserva' : 'Nueva reserva'}
    >
      {saved ? (
        <div className="reservation-success">
          <Icon name="check" size={36} />
          <h2 tabIndex={-1} ref={successHeading}>
            {id ? 'Cambios guardados' : 'Recibimos tu reserva'}
          </h2>
          <p>
            {id
              ? 'Así quedó la reserva.'
              : 'Falta que el local la confirme. Podés seguir el estado en Mis reservas.'}
          </p>
          <ReservaDetails reserva={saved} />
          <div className="form-actions">
            <a className="button button--primary" href="#/reservas">
              Ver reservas
            </a>
            {!id && (
              <Button variant="text" onClick={() => setSaved(null)}>
                Hacer otra reserva
              </Button>
            )}
          </div>
        </div>
      ) : id ? (
        <EditReserva id={id} save={save} busy={busy} />
      ) : (
        <ReservaForm onSubmit={save} busy={busy} />
      )}
    </section>
  );
}
