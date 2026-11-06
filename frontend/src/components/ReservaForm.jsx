import { useSession } from './Session.jsx';
import { useRef, useState } from 'react';
import { toDateInput, formatDate } from '../utils/dates.js';
import {
  validateReserva,
  toReservaPayload,
} from '../utils/reservaValidation.js';
import { reservaStates, stateLabel } from '../utils/content.js';
import { useNotifications } from './Notifications.jsx';
import Field from './Field.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';

export default function ReservaForm({ initialValues, onSubmit, busy }) {
  const { user } = useSession();
  const admin = user?.rol === 'admin';
  const editing = !!initialValues;
  const [values, setValues] = useState(() => ({
    fecha: initialValues?.fecha || toDateInput(),
    hora: initialValues?.hora?.slice(0, 5) || '',
    cantidadPersonas: String(initialValues?.cantidadPersonas || ''),
    idCliente: String(initialValues?.idCliente || user?.id || ''),
    ...(editing && admin && { estado: initialValues.estado || 'pendiente' }),
  }));
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const { notify } = useNotifications();
  const validate = (nextValues) =>
    validateReserva(nextValues, { allowPast: editing });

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
    if (busy) return;
    const validation = validate(values);
    setErrors(validation);
    if (Object.keys(validation).length) {
      notify(
        'Revisá los campos señalados antes de guardar la reserva.',
        'error',
      );
      form.current.elements.namedItem(Object.keys(validation)[0])?.focus();
      return;
    }
    await onSubmit(toReservaPayload(values));
  }

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      className="reservation-form"
      aria-label={editing ? 'Editar reserva' : 'Solicitar reserva'}
      aria-busy={busy || undefined}
    >
      <p className="form-intro">
        {editing
          ? 'Actualizá los datos de esta reserva.'
          : 'Completá los datos para solicitar tu mesa.'}{' '}
        Los campos con * son obligatorios.
      </p>
      <div className="form-grid">
        <Field
          label="Fecha"
          type="date"
          min={editing ? undefined : toDateInput()}
          required
          {...fieldProps('fecha')}
        />
        <Field label="Hora" type="time" required {...fieldProps('hora')} />
        <Field
          label="Cantidad de personas"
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
      <div className="reservation-summary">
        <Icon name="calendar" />
        <p>
          {values.fecha ? formatDate(values.fecha) : 'Elegí una fecha'}
          {values.hora && ` · ${values.hora}`}
          {Number(values.cantidadPersonas) > 0 &&
            ` · ${values.cantidadPersonas} ${Number(values.cantidadPersonas) === 1 ? 'persona' : 'personas'}`}
        </p>
      </div>
      <div className="form-actions">
        <Button type="submit" busy={busy} icon="arrow">
          {busy
            ? 'Guardando…'
            : editing
              ? 'Guardar cambios'
              : 'Solicitar reserva'}
        </Button>
        {!busy && (
          <a className="text-link" href={editing ? '#/reservas' : '#/'}>
            Cancelar
          </a>
        )}
      </div>
      {!editing && (
        <p className="form-note">
          Tu solicitud queda pendiente de confirmación. El envío no garantiza
          disponibilidad.
        </p>
      )}
    </form>
  );
}
