interface InputProps {
  label: string;
  name: string;
  type?: 'text' | 'number' | 'date' | 'datetime-local' | 'email' | 'tel' | 'password';
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
}

function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  readOnly = false,
  min,
  max,
  step,
}: InputProps) {
  const hasError = Boolean(error);
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className={`form-control${hasError ? ' is-invalid' : ''}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        min={min}
        max={max}
        step={step}
      />
      {hasError && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}

export default Input;
