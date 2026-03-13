import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './ConfirmDialog.css';

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="confirm-dialog-backdrop" onClick={!isLoading ? onClose : undefined}>
      <div
        className="confirm-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <button
          type="button"
          className="confirm-dialog-close"
          onClick={onClose}
          aria-label="Close confirmation popup"
          disabled={isLoading}
        >
          <X size={20} />
        </button>

        <div className="confirm-dialog-icon">
          <AlertTriangle size={24} />
        </div>

        <div className="confirm-dialog-copy">
          <h3 id="confirm-dialog-title">{title}</h3>
          <p>{message}</p>
        </div>

        <div className="confirm-dialog-actions">
          <button type="button" className="confirm-dialog-btn secondary" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </button>
          <button type="button" className="confirm-dialog-btn danger" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
