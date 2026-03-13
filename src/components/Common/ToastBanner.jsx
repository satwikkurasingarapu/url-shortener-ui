import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import './ToastBanner.css';

const ToastBanner = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      onClose();
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [onClose, toast]);

  if (!toast) {
    return null;
  }

  return (
    <div className="toast-banner-wrap" aria-live="polite" aria-atomic="true">
      <div className={`toast-banner ${toast.variant || 'success'}`} role="status">
        <div className="toast-banner-icon">
          <CheckCircle2 size={20} />
        </div>
        <div className="toast-banner-copy">
          <strong>{toast.title}</strong>
          {toast.message ? <span>{toast.message}</span> : null}
        </div>
        <button type="button" className="toast-banner-close" onClick={onClose} aria-label="Close notification">
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default ToastBanner;
