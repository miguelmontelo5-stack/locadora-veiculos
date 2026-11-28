interface CardProps {
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

function Card({ title, subtitle, headerAction, children, className = '' }: CardProps) {
  const hasHeader = Boolean(title ?? headerAction);
  return (
    <div className={`card shadow-sm ${className}`.trim()}>
      {hasHeader && (
        <div className="card-header d-flex justify-content-between align-items-center">
          <div>
            {title && <h5 className="mb-0">{title}</h5>}
            {subtitle && <small className="text-muted">{subtitle}</small>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
}

export default Card;
