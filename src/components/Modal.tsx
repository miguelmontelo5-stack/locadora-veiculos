import Button from './Button';

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger' | 'success' | 'warning';
  cancelLabel?: string;
  children: React.ReactNode;
  loading?: boolean;
}

function Modal({
  show,
  title,
  onClose,
  onConfirm,
  confirmLabel = 'Confirmar',
  confirmVariant = 'danger',
  cancelLabel = 'Cancelar',
  children,
  loading = false,
}: ModalProps) {
  if (!show) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop fade show"
        onClick={loading ? undefined : onClose}
      />

      {/* Dialog */}
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            {/* Header */}
            <div className="modal-header">
              <h5 className="modal-title" id="modal-title">
                {title}
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Fechar"
                disabled={loading}
                onClick={onClose}
              />
            </div>

            {/* Body */}
            <div className="modal-body">{children}</div>

            {/* Footer */}
            <div className="modal-footer">
              <Button
                label={cancelLabel}
                variant="secondary"
                disabled={loading}
                onClick={onClose}
              />
              {onConfirm && (
                <Button
                  label={loading ? 'Aguarde...' : confirmLabel}
                  variant={confirmVariant}
                  disabled={loading}
                  onClick={onConfirm}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Modal;
