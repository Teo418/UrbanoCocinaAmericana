import Icon from './Icon.jsx';

export default function Button({ children, variant = 'primary', icon, busy = false, className = '', disabled, ...props }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} aria-busy={busy || undefined} className={`button button--${variant} ${className}`}>
      {busy ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
