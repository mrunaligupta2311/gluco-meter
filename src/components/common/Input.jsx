import { forwardRef } from 'react';
import './Input.css';

const Input = forwardRef(function Input({
  label, error, hint, id, className = '', ...props
}, ref) {
  const inputId = id || props.name;
  return (
    <div className="gm-field">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input
        ref={ref}
        id={inputId}
        className={`gm-input ${error ? 'gm-input-error' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
      {error && <span id={`${inputId}-error`} className="gm-field-error">{error}</span>}
      {!error && hint && <span id={`${inputId}-hint`} className="gm-field-hint">{hint}</span>}
    </div>
  );
});

export default Input;
