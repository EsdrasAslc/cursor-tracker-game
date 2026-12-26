import { useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import type { ChildStatsSummary } from '../../hooks/useGameData';
import { Modal } from '../ui/Modal';
import { ChildCard } from './ChildCard';
import { CreateChildForm } from './CreateChildForm';

interface ChildSelectorModalProps {
  open: boolean;
  onClose?: () => void;
  closeable?: boolean;
  childSummaries: ChildStatsSummary[];
  activeChildId: string | null;
  classrooms: string[];
  onSelectChild: (childId: string) => void;
  onCreateChild: (input: {
    name: string;
    classroom: string;
    avatarEmoji: string;
    avatarColor: string;
  }) => void;
  onDeleteChild: (childId: string) => void;
}

export function ChildSelectorModal({
  open,
  onClose,
  closeable = true,
  childSummaries,
  activeChildId,
  classrooms,
  onSelectChild,
  onCreateChild,
  onDeleteChild,
}: ChildSelectorModalProps) {
  const [mode, setMode] = useState<'existing' | 'new'>(
    childSummaries.length === 0 ? 'new' : 'existing'
  );

  const effectiveMode = childSummaries.length === 0 ? 'new' : mode;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeable={closeable}
      title="Quem vai jogar agora?"
      subtitle="Escolha uma criança já cadastrada ou crie um novo perfil para acompanhar a evolução individual e da turma."
      maxWidthClass="max-w-xl"
    >
      {childSummaries.length > 0 && (
        <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl mb-4">
          <button
            type="button"
            onClick={() => setMode('existing')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
              effectiveMode === 'existing'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Crianças Cadastradas ({childSummaries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
              effectiveMode === 'new'
                ? 'bg-white text-emerald-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Nova Criança</span>
          </button>
        </div>
      )}

      {effectiveMode === 'existing' ? (
        <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
          {childSummaries.map((summary) => (
            <ChildCard
              key={summary.child.id}
              summary={summary}
              isActive={summary.child.id === activeChildId}
              onSelect={(id) => {
                onSelectChild(id);
                onClose?.();
              }}
              onDelete={onDeleteChild}
            />
          ))}
        </div>
      ) : (
        <CreateChildForm
          existingClassrooms={classrooms}
          onCreate={(input) => {
            onCreateChild(input);
            setMode('existing');
            onClose?.();
          }}
          onCancel={childSummaries.length > 0 ? () => setMode('existing') : undefined}
        />
      )}
    </Modal>
  );
}
