import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import './Alert.css';

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

export default function Alert({
  type = 'info', title, children, onClose
}) {
  const Icon = icons[type] || Info;
  return (
    <div className={`gm-alert gm-alert-${type}`} role="alert">
      <Icon className="gm-alert-icon" size={19} />
      <div className="gm-alert-body">
        {title && <strong>{title}</strong>}
        {children && <span>{children}</span>}
      </div>
      {onClose && (
        <button type="button" className="gm-alert-close" onClick={onClose} aria-label="Dismiss">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
