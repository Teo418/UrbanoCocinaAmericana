export default function Brand({ large = false }) {
  return <a href="#/" className={`brand ${large ? 'brand--large' : ''}`} aria-label="Urbano Cocina Americana, inicio"><span className="brand__name">URBANO<span aria-hidden="true">®</span></span><span className="brand__tagline">Cocina Americana</span></a>;
}
