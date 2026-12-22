import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastContextValue {
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismiss = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none no-print"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-card-hover text-sm font-medium transition-all ${
              toast.tone === 'success'
                ? 'bg-[#17312A] text-[#FAF7F2] border-[#254A3F]'
                : toast.tone === 'error'
                  ? 'bg-[#8F2D14] text-white border-[#B43D1E]'
                  : 'bg-white text-[#17312A] border-[#E0D8C9]'
            }`}
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-4.5 h-4.5 text-[#7BD1A5] shrink-0 mt-0.5" />
            )}
            {toast.tone === 'error' && (
              <AlertCircle className="w-4.5 h-4.5 text-[#FFC1B0] shrink-0 mt-0.5" />
            )}
            {toast.tone === 'info' && (
              <Info className="w-4.5 h-4.5 text-[#2B6A5B] shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="opacity-70 hover:opacity-100 transition-opacity p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
