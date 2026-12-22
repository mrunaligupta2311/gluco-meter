import { useEffect } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

export default function Modal({
  open, onClose, title, children, size = 'md'
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="gm-modal-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose?.();
    }}>
      <section className={`gm-modal gm-modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="gm-modal-header">
          <h2>{title}</h2>
          <button type="button" className="gm-modal-close" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </header>
        <div className="gm-modal-content">{children}</div>
      </section>
    </div>
  );
}
