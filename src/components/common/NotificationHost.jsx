
import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import './NotificationHost.css';

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info
};

export default function NotificationHost() {
  const [toast, setToast] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    const onNotify = event => {
      setToast({
        ...event.detail,
        id: Date.now()
      });
    };

    const onConfirm = event => setConfirmation(event.detail);

    window.addEventListener('gm:notify', onNotify);
    window.addEventListener('gm:confirm', onConfirm);

    return () => {
      window.removeEventListener('gm:notify', onNotify);
      window.removeEventListener('gm:confirm', onConfirm);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const closeConfirmation = result => {
    confirmation?.resolve(result);
    setConfirmation(null);
  };

  const Icon = toast ? (icons[toast.type] || Info) : Info;

  return (
    <>
      {toast && (
        <div className={`gm-toast gm-toast-${toast.type || 'info'}`} role={toast.type === "error" ? "alert" : "status"}>
          <Icon size={21} />
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <X size={17} />
          </button>
        </div>
      )}

      {confirmation && (
        <div className="gm-modal-backdrop" onMouseDown={e => {
          if (e.target === e.currentTarget) closeConfirmation(false);
        }}>
          <section className="gm-confirm-modal" role="alertdialog"
            aria-modal="true" aria-labelledby="gm-confirm-title">
            <div className={`gm-confirm-icon ${confirmation.danger ? 'danger' : ''}`}>
              {confirmation.danger ? <AlertTriangle size={25} /> : <Info size={25} />}
            </div>
            <h2 id="gm-confirm-title">{confirmation.title}</h2>
            <p>{confirmation.message}</p>
            <div className="gm-confirm-actions">
              <button className="gm-cancel-button" onClick={() => closeConfirmation(false)}>
                {confirmation.cancelText}
              </button>
              <button className={`gm-confirm-button ${confirmation.danger ? 'danger' : ''}`}
                onClick={() => closeConfirmation(true)}>
                {confirmation.confirmText}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
