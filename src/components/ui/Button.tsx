import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-indigo-600 hover:bg-indigo-500 active:translate-y-0.5 text-white shadow-md shadow-indigo-200 border-b-4 border-indigo-800',
  secondary:
    'bg-white hover:bg-slate-50 active:translate-y-0.5 text-slate-700 border-2 border-slate-200 shadow-sm',
  success:
    'bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white shadow-md shadow-emerald-200 border-b-4 border-emerald-700',
  warning:
    'bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 shadow-md shadow-amber-200 border-b-4 border-amber-600',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-600',
  danger:
    'bg-rose-500 hover:bg-rose-400 active:translate-y-0.5 text-white shadow-sm border-b-4 border-rose-700',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm font-bold rounded-2xl gap-2',
  lg: 'px-6 py-3.5 text-base font-bold rounded-2xl gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex items-center justify-center font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
