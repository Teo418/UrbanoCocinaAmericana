import { useId } from 'react';

export default function Field({ label, error, hint, children, className = '', ...props }) {
  const id = useId();
  const attributes = {
    ...props,
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  };

  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}{props.required && <span aria-hidden="true"> *</span>}</label>
      {children ? <select {...attributes}>{children}</select> : <input {...attributes} />}
      {hint && <span className="field__hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field__error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}
