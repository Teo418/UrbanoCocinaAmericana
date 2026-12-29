import { useSession } from './Session.jsx';
import { useRef, useState } from 'react';
import { toDateInput } from '../utils/dates.js';
import { readDraft, saveDraft } from '../utils/reservaDraft.js';
import {
  validateReserva,
  toReservaPayload,
} from '../utils/reservaValidation.js';
import { getConfig } from '../services/siteService.js';
import { business, reservaStates, stateLabel } from '../utils/content.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useNotifications } from './Notifications.jsx';
import Field from './Field.jsx';
import Button from './Button.jsx';
import SedeField from './SedeField.jsx';

export default function ReservaForm({ initialValues, onSubmit, busy }) {
  const { user, loading } = useSession();
  const admin = user?.rol === 'admin';
  const editing = !!initialValues;
  const { data: info } = useAsyncResource(getConfig);
  const sedes = info?.sedes || business.sedes;
  const [draft] = useState(() => (editing ? null : readDraft()));
  const [fields, setValues] = useState(() => ({
    sede: initialValues?.sede || draft?.sede || '',
    fecha: initialValues?.fecha || draft?.fecha || toDateInput(),
    hora: initialValues?.hora?.slice(0, 5) || draft?.hora || '',
    cantidadPersonas: String(
      initialValues?.cantidadPersonas || draft?.cantidadPersonas || '',
    ),
    ...(editing && admin && { estado: initialValues.estado || 'pendiente' }),
  }));
  // Con una sola sede no hay nada que elegir.
  const values = {
    ...fields,
    sede: fields.sede || (sedes.length === 1 ? sedes[0].nombre : ''),
  };
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const { notify } = useNotifications();
  const idCliente = initialValues?.idCliente || user?.id;
  function validate(nextValues) {
    const found = validateReserva(
      { ...nextValues, idCliente },
      { allowPast: editing },
    );
    // Sin sesión todavía no hay cliente: la cuenta se pide después de validar.
    if (!user) delete found.idCliente;
    return found;
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    disabled: busy,
    onChange: (event) => {
      const updated = { ...values, [name]: event.target.value };
      setValues(updated);
      if (errors[name])
        setErrors((current) => ({
          ...current,
          [name]: validate(updated)[name],
        }));
    },
    onBlur: () =>
      setErrors((current) => ({ ...current, [name]: validate(values)[name] })),
  });

  async function submit(event) {
    event.preventDefault();
    if (busy || loading) return;
    const validation = validate(values);
    setErrors(validation);
    if (Object.keys(validation).length) {
      notify(
        'Revisá los campos señalados para seguir.',
        'error',
      );
      form.current.elements.namedItem(Object.keys(validation)[0])?.focus();
      return;
    }
    if (!user) {
      saveDraft(values);
      window.location.hash = '/ingresar?volver=%2Freservar';
      return;
    }
    await onSubmit(toReservaPayload({ ...values, idCliente }));
  }

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      className="reservation-form"
      aria-label={editing ? 'Editar reserva' : 'Reservar mesa'}
      aria-busy={busy || undefined}
    >
      {draft && user && (
        <p className="form-intro">
          Ya ingresaste. Revisá los datos y confirmá la reserva.
        </p>
      )}
      <div className="form-grid">
        <SedeField
          label="Sede"
          className="field--full"
          sedes={sedes}
          {...fieldProps('sede')}
        />
        <Field
          label="Fecha"
          type="date"
          min={editing ? undefined : toDateInput()}
          required
          {...fieldProps('fecha')}
        />
        <Field label="Hora" type="time" required {...fieldProps('hora')} />
        <Field
          label="Personas"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          required
          placeholder="Ej. 2"
          {...fieldProps('cantidadPersonas')}
        />
        {editing && admin && (
          <Field
            label="Estado de la reserva"
            required
            className="field--full"
            {...fieldProps('estado')}
          >
            {!reservaStates.some((state) => state.value === values.estado) && (
              <option value={values.estado}>{stateLabel(values.estado)}</option>
            )}
            {reservaStates.map((state) => (
              <option key={state.value} value={state.value}>
                {state.label}
              </option>
            ))}
          </Field>
        )}
      </div>
      <div className="form-actions">
        <Button type="submit" variant={editing ? 'primary' : 'action'} busy={busy}>
          {busy
            ? 'Guardando…'
            : editing
              ? 'Guardar cambios'
              : 'Reservar mesa'}
        </Button>
        {editing && !busy && (
          <a className="text-link" href="#/reservas">
            Volver sin guardar
          </a>
        )}
      </div>
      {!editing && (
        <p className="form-note">
          El local tiene que confirmarla según la disponibilidad.
        </p>
      )}
    </form>
  );
}
