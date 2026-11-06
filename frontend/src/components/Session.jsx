import { createContext, useContext, useEffect, useState } from 'react';
import {
  currentUser,
  login,
  register,
  logout,
} from '../services/siteService.js';
import ResourceState from './ResourceState.jsx';
import { useNotifications } from './Notifications.jsx';
const Context = createContext(null);
export function SessionProvider({ children }) {
  const { notify } = useNotifications();
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(null);
  async function reload() {
    setLoading(true);
    setError(null);
    try {
      setUser(await currentUser());
    } catch (e) {
      setError(e);
      notify(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    reload();
  }, []);
  async function access(values, signup) {
    const u = await (signup ? register(values) : login(values));
    setUser(u);
    return u;
  }
  async function exit() {
    await logout();
    setUser(null);
    window.location.hash = '/';
  }
  return (
    <Context.Provider value={{ user, loading, error, reload, access, exit }}>
      {children}
    </Context.Provider>
  );
}
export const useSession = () => useContext(Context);
export function Access({ children, admin = false }) {
  const { user, loading, error, reload } = useSession();
  if (loading) return <ResourceState loading />;
  if (error)
    return (
      <ResourceState title="No pudimos verificar tu sesión" onRetry={reload}>
        {error.message}
      </ResourceState>
    );
  if (!user)
    return (
      <div className="container page">
        <h1>Ingresá a tu cuenta</h1>
        <p>Necesitás una cuenta para continuar.</p>
        <a
          className="button button--primary"
          href={`#/ingresar?volver=${encodeURIComponent(window.location.hash.slice(1))}`}
        >
          Ingresar o registrarme
        </a>
      </div>
    );
  if (admin && user.rol !== 'admin')
    return (
      <div className="container page">
        <h1>Acceso restringido</h1>
        <a href="#/">Volver al inicio</a>
      </div>
    );
  return children;
}
export function AccountLinks() {
  const session = useSession(),
    { notify } = useNotifications();
  return (
    <div className="account-links container">
      <a href="#/carrito">Mi carrito</a>
      {session.user ? (
        <>
          <a href="#/reservas">Mis reservas</a>
          <a href="#/pedidos">Mis pedidos</a>
          <a href="#/fotos">Mis fotos</a>
          {session.user.rol === 'admin' && <a href="#/admin">Administración</a>}
          <button
            type="button"
            className="text-link"
            onClick={async () => {
              try {
                await session.exit();
                notify('Sesión cerrada.');
              } catch (e) {
                notify(e.message, 'error');
              }
            }}
          >
            Salir ({session.user.nombre})
          </button>
        </>
      ) : (
        <a href="#/ingresar">Ingresar</a>
      )}
    </div>
  );
}
