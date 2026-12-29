import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  currentUser,
  login,
  register,
  logout,
} from '../services/siteService.js';
import Icon from './Icon.jsx';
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
  if (loading)
    return (
      <div className="container page">
        <ResourceState loading />
      </div>
    );
  if (error)
    return (
      <div className="container page">
        <ResourceState title="No pudimos verificar tu sesión" onRetry={reload}>
          {error.message}
        </ResourceState>
      </div>
    );
  if (!user)
    return (
      <div className="container page">
        <h1>Ingresá a tu cuenta</h1>
        <p>Esta sección es para ver lo tuyo: pedidos, reservas y fotos.</p>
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
        <p>Esta sección es solo para el equipo del local.</p>
        <a className="button button--primary" href="#/">
          Volver al inicio
        </a>
      </div>
    );
  return children;
}
export function AccountLinks() {
  const { user, exit } = useSession();
  const { notify } = useNotifications();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  if (!user)
    return (
      <a className="tool" href="#/ingresar">
        <Icon name="user" />
        <span className="tool__label">Mi cuenta</span>
      </a>
    );

  async function leave() {
    setOpen(false);
    try {
      await exit();
      notify('Sesión cerrada.');
    } catch (e) {
      notify(e.message, 'error');
    }
  }

  return (
    <div
      ref={root}
      className="account"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="tool"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen(!open)}
      >
        <Icon name="user" />
        <span className="tool__label">Mi cuenta</span>
      </button>
      {open && (
        <div id="account-menu" className="account__menu">
          <p>{user.nombre}</p>
          {[
            ...(user.rol === 'admin'
              ? [
                  ['/admin', 'Administración'],
                  ['/pedidos', 'Pedidos del local'],
                  ['/reservas', 'Reservas del local'],
                ]
              : [
                  ['/pedidos', 'Mis pedidos'],
                  ['/reservas', 'Mis reservas'],
                ]),
            ['/fotos', 'Mis fotos'],
          ].map(([path, text]) => (
            <a key={path} href={`#${path}`} onClick={() => setOpen(false)}>
              {text}
            </a>
          ))}
          <button type="button" onClick={leave}>
            Salir
          </button>
        </div>
      )}
    </div>
  );
}
