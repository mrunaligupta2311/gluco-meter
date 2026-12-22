import { LoaderCircle } from 'lucide-react';
import './Button.css';

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, className = '',
  type = 'button', ...props
}) {
  return (
    <button
      type={type}
      className={`gm-btn gm-btn-${variant} gm-btn-${size} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle size={17} className="gm-btn-spinner" />}
      {children}
    </button>
  );
}
