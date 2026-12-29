import { useState } from 'react';
import { useSession } from '../components/Session.jsx';
import { useNotifications } from '../components/Notifications.jsx';
import Field from '../components/Field.jsx';
import Button from '../components/Button.jsx';
const reasons = {
  '/reservar':
    'Para confirmar la reserva necesitás una cuenta. Guardamos lo que cargaste.',
  '/carrito':
    'Para confirmar el pedido necesitás una cuenta. Guardamos lo que elegiste.',
};
export default function AuthPage() {
  const session = useSession(),
    { notify } = useNotifications();
  const [signup, setSignup] = useState(false),
    [busy, setBusy] = useState(false);
  const requested = new URLSearchParams(
    window.location.hash.split('?')[1],
  ).get('volver');
  const back = requested?.startsWith('/') ? requested : null;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const user = await session.access(
        Object.fromEntries(new FormData(e.currentTarget)),
        signup,
      );
      notify(signup ? 'Cuenta creada.' : 'Sesión iniciada.');
      window.location.hash =
        back || (user.rol === 'admin' ? '/admin' : '/');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page page--narrow">
      <h1>{signup ? 'Crear cuenta' : 'Ingresar'}</h1>
      {reasons[back] && <p>{reasons[back]}</p>}
      <form
        className="panel compact-form"
        onSubmit={submit}
        aria-busy={busy}
      >
        {signup && (
          <>
            <Field
              label="Nombre"
              name="nombre"
              autoComplete="name"
              required
              maxLength={200}
            />
            <Field
              label="Teléfono"
              name="telefono"
              type="tel"
              autoComplete="tel"
              required
              maxLength={50}
            />
          </>
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
        />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete={signup ? 'new-password' : 'current-password'}
          required
          minLength={8}
          maxLength={128}
          hint={signup ? 'Al menos 8 caracteres.' : undefined}
        />
        <Button type="submit" busy={busy}>
          {signup ? 'Crear cuenta' : 'Ingresar'}
        </Button>
        <Button
          variant="text"
          disabled={busy}
          onClick={() => setSignup(!signup)}
        >
          {signup ? 'Ya tengo cuenta' : 'No tengo cuenta'}
        </Button>
      </form>
    </div>
  );
}
