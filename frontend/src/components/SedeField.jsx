import Field from './Field.jsx';

export default function SedeField({ sedes, value, ...props }) {
  return (
    <Field required value={value} {...props}>
      <option value="">Elegí una sede</option>
      {/* Una reserva puede tener una sede que ya no está en la lista. */}
      {value && !sedes.some((sede) => sede.nombre === value) && (
        <option value={value}>{value}</option>
      )}
      {sedes.map((sede) => (
        <option key={sede.id} value={sede.nombre}>
          {sede.nombre}, {sede.direccion}
        </option>
      ))}
    </Field>
  );
}
