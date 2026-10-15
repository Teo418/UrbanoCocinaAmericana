import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('No se pudo mostrar la aplicación:', error);
  }

  render() {
    if (this.state.hasError) return <main className="container page"><h1>Algo no salió bien.</h1><p>No pudimos mostrar esta pantalla. Recargá para volver a intentarlo.</p><button type="button" className="button button--primary" onClick={() => window.location.reload()}>Recargar página</button></main>;
    return this.props.children;
  }
}
