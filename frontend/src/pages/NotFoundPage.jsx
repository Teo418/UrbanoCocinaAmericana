export default function NotFoundPage() {
  return (
    <div className="container page">
      <h1>No encontramos esta página</h1>
      <p>El enlace puede estar mal escrito o la página ya no existe.</p>
      <a className="button button--primary" href="#/">
        Volver al inicio
      </a>
    </div>
  );
}
