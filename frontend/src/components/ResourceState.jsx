import Button from './Button.jsx';
import Icon from './Icon.jsx';

export default function ResourceState({ loading, title, children, onRetry, compact = false, icon = 'info' }) {
  return (
    <div className={`resource-state ${compact ? 'resource-state--compact' : ''}`} role={loading ? 'status' : undefined} aria-busy={loading || undefined}>
      {loading ? <span className="spinner" aria-hidden="true" /> : <Icon name={icon} size={28} />}
      <div><p className="resource-state__title">{loading ? 'Cargando…' : title}</p>{children && <p>{children}</p>}</div>
      {onRetry && !loading && <Button variant="secondary" icon="refresh" onClick={onRetry}>Volver a intentar</Button>}
    </div>
  );
}
