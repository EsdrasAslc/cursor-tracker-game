import type { AttemptRecord, ChildProfile, StorageAdapter, StorageData } from '../types/game';
import { STAGES } from '../data/stages';

const STORAGE_KEY = 'cursor_tracker_game_v1';

const EMPTY_DATA: StorageData = {
  children: [],
  attempts: [],
  activeChildId: null,
};

export class LocalStorageAdapter implements StorageAdapter {
  private readonly key: string;

  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  load(): StorageData {
    if (typeof window === 'undefined') return EMPTY_DATA;
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return EMPTY_DATA;
      const parsed = JSON.parse(raw) as Partial<StorageData>;
      const normalizedAttempts: AttemptRecord[] = Array.isArray(parsed.attempts)
        ? parsed.attempts.map((a) => ({
            ...a,
            mode: a.mode === 'drag' ? 'drag' : 'trace',
            inputDevice: a.inputDevice === 'touchpad' ? 'touchpad' : 'mouse',
          }))
        : [];
      return {
        children: Array.isArray(parsed.children) ? parsed.children : [],
        attempts: normalizedAttempts,
        activeChildId: typeof parsed.activeChildId === 'string' ? parsed.activeChildId : null,
      };
    } catch {
      return EMPTY_DATA;
    }
  }

  save(data: StorageData): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(data));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }
}

export const defaultStorageAdapter = new LocalStorageAdapter();

/**
 * Generates a downloadable CSV report of all attempts for educators.
 */
export function buildCsvReport(children: ChildProfile[], attempts: AttemptRecord[]): string {
  const childMap = new Map(children.map((c) => [c.id, c]));
  const stageMap = new Map(STAGES.map((s) => [s.id, s]));

  const headers = [
    'Data/Hora',
    'Criança',
    'Turma',
    'Modo',
    'Dispositivo',
    'Fase',
    'Título da Fase',
    'Precisão (%)',
    'Estabilidade (%)',
    'Pontuação',
    'Tempo (s)',
    'Saídas da Trilha',
    'Estrelas',
  ];

  const rows = attempts.map((a) => {
    const child = childMap.get(a.childId);
    const stage = stageMap.get(a.stageId);
    return [
      new Date(a.timestamp).toLocaleString('pt-BR'),
      child?.name ?? 'Desconhecida',
      child?.classroom ?? '-',
      a.mode === 'drag' ? 'Pegar e Arrastar' : 'Apenas Traçado',
      a.inputDevice === 'touchpad' ? 'Touchpad' : 'Mouse',
      String(a.stageId),
      stage?.title ?? `Fase ${a.stageId}`,
      String(a.accuracy),
      String(a.smoothness),
      String(a.score),
      (a.durationMs / 1000).toFixed(2),
      String(a.offTrackCount),
      String(a.stars),
    ]
      .map((cell) => `"${cell.replace(/"/g, '""')}"`)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
