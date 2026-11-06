import { getConfig } from '../services/siteService.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createReserva,
  getReserva,
  updateReserva,
} from '../services/reservasService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { business } from '../utils/content.js';
import {
  useErrorNotification,
  useNotifications,
} from '../components/Notifications.jsx';
import Button from '../components/Button.jsx';
import ReservaForm from '../components/ReservaForm.jsx';
import ReservaDetails from '../components/ReservaDetails.jsx';
import ResourceState from '../components/ResourceState.jsx';
import Icon from '../components/Icon.jsx';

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

export default function ReservaPage({ id }) {
  const { data: info } = useAsyncResource(getConfig);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);
  const saving = useRef(false);
  const { notify } = useNotifications();
  const successHeading = useRef(null);
  const formPanel = useRef(null);
  const previousSaved = useRef(false);

  useEffect(() => {
    if (saved) successHeading.current?.focus();
    else if (previousSaved.current)
      formPanel.current?.querySelector('input')?.focus();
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
    <div className="container page reservation-page">
      <a className="back-link" href={id ? '#/reservas' : '#/'}>
        {id ? 'Volver a reservas' : 'Volver al inicio'}
      </a>
      <div className="reservation-layout">
        <aside className="reservation-intro">
          <h1>{id ? 'Tu reserva.' : 'Reservá tu mesa.'}</h1>
          <p className="reservation-lead">
            El próximo encuentro
            <br />
            es en Urbano.
          </p>
          <div className="visit-details">
            <p>
              <Icon name="pin" />
              {info?.direccion || business.address}
            </p>
            <p>
              <Icon name="clock" />
              {info?.horarios || business.hours}
            </p>
          </div>
          <p>¿Ya tenés una reserva?</p>
          <a className="text-link" href="#/reservas">
            Consultar reservas <Icon name="arrow" />
          </a>
        </aside>
        <section
          ref={formPanel}
          className="form-panel"
          aria-label={id ? 'Editar reserva' : 'Nueva reserva'}
        >
          {saved ? (
            <div className="reservation-success">
              <Icon name="check" size={36} />
              <h2 tabIndex={-1} ref={successHeading}>
                {id ? 'Cambios guardados.' : 'Solicitud recibida.'}
              </h2>
              <p>
                {id
                  ? 'Estos son los datos actualizados.'
                  : 'Guardá el número de tu reserva para consultarla. El local todavía debe confirmar tu solicitud.'}
              </p>
              <ReservaDetails reserva={saved} />
              <div className="form-actions">
                <a className="button button--secondary" href="#/reservas">
                  Ver reservas <Icon name="arrow" />
                </a>
                {!id && (
                  <Button variant="text" onClick={() => setSaved(null)}>
                    Solicitar otra reserva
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
      </div>
    </div>
  );
}
