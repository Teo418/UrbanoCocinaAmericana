import { useEffect, useId, useRef } from 'react';
import Icon from './Icon.jsx';
import { useNotifications } from './Notifications.jsx';

export default function Dialog({ open, onClose, title, children, busy = false, onKeyDown }) {
  const ref = useRef(null);
  const titleId = useId();
  const { setNotificationTarget } = useNotifications();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    setNotificationTarget(dialog);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = oldOverflow;
      setNotificationTarget((current) => current === dialog ? null : current);
    };
  }, [open, setNotificationTarget]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} aria-busy={busy || undefined} onKeyDown={onKeyDown} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }} onClick={(event) => { if (event.target === ref.current && !busy) onClose(); }}>
      <div className="dialog__body">
        <div className="dialog__heading"><h2 id={titleId}>{title}</h2><button type="button" disabled={busy} className="icon-button" aria-label="Cerrar ventana" onClick={onClose}><Icon name="close" /></button></div>
        {open && children}
      </div>
    </dialog>
  );
}
