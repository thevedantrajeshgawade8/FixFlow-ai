import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useFixFlow } from '../context/useFixFlow';

export function ToastContainer() {
  const { toasts, dismissToast } = useFixFlow();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning'
              ? AlertTriangle
              : toast.variant === 'error'
                ? XCircle
                : Info;

        return (
          <div key={toast.id} className={`toast-item ${toast.variant}`} role="status">
            <Icon size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <div className="toast-title">{toast.title}</div>
              {toast.description && <div className="toast-desc">{toast.description}</div>}
            </div>
            <button
              type="button"
              className="toast-dismiss"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
