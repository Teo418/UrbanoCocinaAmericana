export default function Brand({ large = false }) {
  return (
    <a href="#/" className={`brand ${large ? 'brand--large' : ''}`} aria-label="Urbano Cocina Americana, inicio">
      <span className="brand__mark" aria-hidden="true">U</span>
      <span className="brand__text">
        <span className="brand__name">Urbano</span>
        <span className="brand__tagline">Cocina Americana</span>
      </span>
    </a>
  );
}
