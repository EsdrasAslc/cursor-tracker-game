import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  closeable?: boolean;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-xl',
  closeable = true,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open || !closeable || !onClose) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, closeable, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${maxWidthClass} bg-white rounded-3xl shadow-2xl border-2 border-white/80 overflow-hidden animate-pop-in my-auto`}
      >
        {(title || closeable) && (
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-3">
            <div>
              {title && (
                <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-800">
                  {title}
                </h2>
              )}
              {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
            {closeable && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
        <div className="px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}
