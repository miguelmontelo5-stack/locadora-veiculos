interface TextAreaProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

function TextArea({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder,
  error,
  required = false,
  disabled = false,
}: TextAreaProps) {
  const hasError = Boolean(error);
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      <textarea
        id={name}
        name={name}
        className={`form-control${hasError ? ' is-invalid' : ''}`}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
      />
      {hasError && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}

export default TextArea;
