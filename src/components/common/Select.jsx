import './Select.css';

export default function Select({
  label, error, hint, options = [], id, placeholder = 'Select an option',
  className = '', ...props
}) {
  const selectId = id || props.name;
  return (
    <div className="gm-field">
      {label && <label htmlFor={selectId}>{label}</label>}
      <select
        id={selectId}
        className={`gm-select ${error ? 'gm-select-error' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const item = typeof option === 'string'
            ? { label: option, value: option }
            : option;
          return <option key={item.value} value={item.value}>{item.label}</option>;
        })}
      </select>
      {error && <span className="gm-field-error">{error}</span>}
      {!error && hint && <span className="gm-field-hint">{hint}</span>}
    </div>
  );
}
