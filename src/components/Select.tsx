export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

function Select({
  label,
  name,
  value,
  options,
  onChange,
  placeholder = 'Selecione...',
  error,
  required = false,
  disabled = false,
}: SelectProps) {
  const hasError = Boolean(error);
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      <select
        id={name}
        name={name}
        className={`form-select${hasError ? ' is-invalid' : ''}`}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hasError && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}

export default Select;
