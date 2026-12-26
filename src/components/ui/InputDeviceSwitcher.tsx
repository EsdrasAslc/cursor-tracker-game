import { Laptop, Mouse } from 'lucide-react';
import type { InputDevice } from '../../types/game';

interface InputDeviceSwitcherProps {
  device: InputDevice;
  onChange: (device: InputDevice) => void;
  size?: 'sm' | 'md';
}

const DEVICES: { id: InputDevice; label: string; icon: typeof Mouse }[] = [
  { id: 'mouse', label: 'Mouse', icon: Mouse },
  { id: 'touchpad', label: 'Touchpad', icon: Laptop },
];

export function InputDeviceSwitcher({
  device,
  onChange,
  size = 'sm',
}: InputDeviceSwitcherProps) {
  return (
    <div
      className="inline-flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80"
      role="group"
      aria-label="Dispositivo utilizado"
      title="Indique se a criança está usando Mouse ou Touchpad para enriquecer as estatísticas"
    >
      {DEVICES.map(({ id, label, icon: Icon }) => {
        const active = device === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl font-extrabold transition-all cursor-pointer ${
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'
            } ${
              active
                ? 'bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
