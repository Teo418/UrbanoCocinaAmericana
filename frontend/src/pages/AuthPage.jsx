import { useState } from 'react';
import { useSession } from '../components/Session.jsx';
import { useNotifications } from '../components/Notifications.jsx';
import Field from '../components/Field.jsx';
import Button from '../components/Button.jsx';
export default function AuthPage() {
  const session = useSession(),
    { notify } = useNotifications();
  const [signup, setSignup] = useState(false),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await session.access(
        Object.fromEntries(new FormData(e.currentTarget)),
        signup,
      );
      notify(signup ? 'Cuenta creada.' : 'Sesión iniciada.');
      const back = new URLSearchParams(window.location.hash.split('?')[1]).get(
        'volver',
      );
      window.location.hash = back?.startsWith('/') ? back : '/reservas';
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <h1>{signup ? 'Crear cuenta' : 'Ingresar'}</h1>
      <form
        className="form-panel compact-form"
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
          hint="Entre 8 y 128 caracteres."
        />
        <Button type="submit" busy={busy}>
          {signup ? 'Registrarme' : 'Ingresar'}
        </Button>
        <Button
          variant="text"
          disabled={busy}
          onClick={() => setSignup(!signup)}
        >
          {signup ? 'Ya tengo cuenta' : 'Crear una cuenta'}
        </Button>
      </form>
    </div>
  );
}
