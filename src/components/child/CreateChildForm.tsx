import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { AVATAR_OPTIONS } from '../../data/stages';
import { Button } from '../ui/Button';

interface CreateChildFormProps {
  existingClassrooms: string[];
  onCreate: (input: {
    name: string;
    classroom: string;
    avatarEmoji: string;
    avatarColor: string;
  }) => void;
  onCancel?: () => void;
}

export function CreateChildForm({
  existingClassrooms,
  onCreate,
  onCancel,
}: CreateChildFormProps) {
  const [name, setName] = useState('');
  const [classroom, setClassroom] = useState(existingClassrooms[0] ?? 'Turma A');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Digite o nome da criança (pelo menos 2 letras).');
      return;
    }
    setError('');
    onCreate({
      name: trimmed,
      classroom: classroom.trim() || 'Turma Geral',
      avatarEmoji: selectedAvatar.emoji,
      avatarColor: selectedAvatar.color,
    });
    setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5" htmlFor="child-name">
          Nome da Criança
        </label>
        <input
          id="child-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Maria Clara, João Pedro..."
          autoFocus
          className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none text-slate-800 font-semibold placeholder:text-slate-400"
        />
        {error && <p className="text-xs font-bold text-rose-500 mt-1">{error}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5" htmlFor="child-classroom">
          Turma / Grupo
        </label>
        <input
          id="child-classroom"
          type="text"
          value={classroom}
          onChange={(e) => setClassroom(e.target.value)}
          placeholder="Ex: 1º Ano A, Infantil II..."
          className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none text-slate-800 font-semibold placeholder:text-slate-400"
        />
        {existingClassrooms.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {existingClassrooms.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassroom(cls)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  classroom === cls
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <span className="block text-sm font-bold text-slate-700 mb-2">
          Escolha um Mascote
        </span>
        <div className="grid grid-cols-5 gap-2">
          {AVATAR_OPTIONS.map((opt) => {
            const isSelected = selectedAvatar.emoji === opt.emoji;
            return (
              <button
                key={opt.emoji}
                type="button"
                onClick={() => setSelectedAvatar(opt)}
                className={`h-12 rounded-2xl flex items-center justify-center text-2xl transition-all cursor-pointer ${
                  isSelected
                    ? 'scale-105 ring-3 ring-indigo-500 shadow-md'
                    : 'hover:scale-105 border-2 border-slate-200'
                }`}
                style={{
                  backgroundColor: isSelected ? `${opt.color}28` : '#f8fafc',
                }}
                aria-label={`Avatar ${opt.emoji}`}
              >
                {opt.emoji}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="success" icon={<UserPlus className="w-4 h-4" />}>
          Começar com esta Criança
        </Button>
      </div>
    </form>
  );
}
