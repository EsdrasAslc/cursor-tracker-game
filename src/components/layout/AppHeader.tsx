import { BarChart3, Gamepad2, Keyboard, Map, Volume2, VolumeX } from 'lucide-react';
import type { ActiveTab, ChildProfile, InputDevice } from '../../types/game';
import { ActiveChildBadge } from './ActiveChildBadge';
import { InputDeviceSwitcher } from '../ui/InputDeviceSwitcher';

interface AppHeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  activeChild: ChildProfile | null;
  activeChildStars: number;
  inputDevice: InputDevice;
  onInputDeviceChange: (device: InputDevice) => void;
  onOpenChildSelector: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const TABS: { id: ActiveTab; label: string; icon: typeof Map }[] = [
  { id: 'stages', label: 'Fases', icon: Map },
  { id: 'play', label: 'Jogar', icon: Gamepad2 },
  { id: 'keyboard', label: 'Teclado', icon: Keyboard },
  { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
];

export function AppHeader({
  activeTab,
  onTabChange,
  activeChild,
  activeChildStars,
  inputDevice,
  onInputDeviceChange,
  onOpenChildSelector,
  muted,
  onToggleMute,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-sky-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('stages')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center text-2xl shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
            🖱️
          </div>
          <div className="text-left leading-tight">
            <h1 className="text-lg sm:text-xl font-display font-bold bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
              Trilha Mágica
            </h1>
            <p className="text-[11px] font-bold text-slate-400 tracking-wide uppercase">
              Cursor Tracker Game
            </p>
          </div>
        </button>

        {/* Center Tabs */}
        <nav
          aria-label="Navegação principal"
          className="flex items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 order-3 sm:order-2 w-full sm:w-auto justify-center"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 order-2 sm:order-3">
          <div className="hidden lg:block">
            <InputDeviceSwitcher
              device={inputDevice}
              onChange={onInputDeviceChange}
              size="sm"
            />
          </div>
          <ActiveChildBadge
            child={activeChild}
            totalStars={activeChildStars}
            onSwitchChild={onOpenChildSelector}
          />
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar sons' : 'Silenciar sons'}
            title={muted ? 'Ativar sons' : 'Silenciar sons'}
            className={`p-2.5 rounded-2xl border-2 transition-colors cursor-pointer ${
              muted
                ? 'bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-600'
                : 'bg-sky-50 border-sky-200 text-sky-600 hover:bg-sky-100'
            }`}
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
