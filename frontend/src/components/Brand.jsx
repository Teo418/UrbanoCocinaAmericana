import logo from '../assets/images/logo-urbano.webp';

export default function Brand() {
  return (
    <a href="#/" className="brand" aria-label="Urbano Cocina Americana, inicio">
      <img src={logo} alt="" width="480" height="467" />
    </a>
  );
}
