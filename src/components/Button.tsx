interface ButtonProps {
  label: string;
  variant?:
    | 'primary'
    | 'secondary'
    | 'success'
    | 'danger'
    | 'warning'
    | 'info'
    | 'outline-primary'
    | 'outline-secondary'
    | 'outline-danger';
  type?: 'button' | 'submit' | 'reset';
  size?: 'sm' | 'lg';
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}

function Button({
  label,
  variant = 'primary',
  type = 'button',
  size,
  disabled = false,
  className = '',
  onClick,
}: ButtonProps) {
  const sizeClass = size ? ` btn-${size}` : '';
  return (
    <button
      type={type}
      className={`btn btn-${variant}${sizeClass} ${className}`.trim()}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export default Button;
