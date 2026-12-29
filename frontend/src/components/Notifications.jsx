import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

const NotificationContext = createContext(null);

function Toast({ notification, dismiss }) {
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused || hidden || notification.type === 'error') return;
    const timer = setTimeout(() => dismiss(notification.id), 6500);
    return () => clearTimeout(timer);
  }, [notification.id, notification.type, paused, hidden, dismiss]);

  return (
    <div className={`toast toast--${notification.type}`} role={notification.type === 'error' ? 'alert' : 'status'} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Icon name={notification.type === 'success' ? 'check' : 'info'} />
      <p>{notification.message}</p>
      <button type="button" className="icon-button" aria-label="Cerrar notificación" onClick={() => dismiss(notification.id)}><Icon name="close" /></button>
    </div>
  );
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [notificationTarget, setNotificationTarget] = useState(null);
  const dismiss = useCallback((id) => setNotifications((items) => items.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, type = 'success') => {
    setNotifications((items) => items.some((item) => item.message === message)
      ? items
      // Un aviso de éxito reemplaza al anterior; los errores quedan a la vista.
      : [...items.filter((item) => item.type === 'error').slice(-2), { id: crypto.randomUUID(), message, type }]);
  }, []);

  return (
    <NotificationContext.Provider value={{ notify, setNotificationTarget }}>
      {children}
      {createPortal(<section className="notifications" aria-label="Notificaciones">
        {notifications.map((notification) => <Toast key={notification.id} notification={notification} dismiss={dismiss} />)}
      </section>, notificationTarget || document.body)}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}

export function useErrorNotification(error) {
  const { notify } = useNotifications();
  useEffect(() => {
    if (error) notify(error.message, 'error');
  }, [error, notify]);
}
