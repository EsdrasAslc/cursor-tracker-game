import type { ChildProfile } from '../types/game';
import type { KeyboardAttemptRecord } from '../types/keyboard';
import { getKeyboardActivityLabel } from '../data/keyboardLessons';

const KEYBOARD_STORAGE_KEY = 'cursor_tracker_keyboard_attempts_v1';

export function loadKeyboardAttempts(): KeyboardAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEYBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as KeyboardAttemptRecord[];
  } catch {
    return [];
  }
}

export function saveKeyboardAttempts(attempts: KeyboardAttemptRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYBOARD_STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // ignore storage quota errors
  }
}

export function computeKeyboardStars(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 92) return 3;
  if (accuracy >= 75) return 2;
  return 1;
}

/**
 * Generates a downloadable CSV report of all keyboard typing attempts.
 */
export function buildKeyboardCsvReport(
  children: ChildProfile[],
  attempts: KeyboardAttemptRecord[]
): string {
  const childMap = new Map(children.map((c) => [c.id, c]));

  const headers = [
    'Data/Hora',
    'Criança',
    'Turma',
    'Atividade',
    'Tipo',
    'Precisão (%)',
    'Ritmo (letras/min)',
    'Acertos',
    'Erros',
    'Tempo (s)',
    'Estrelas',
    'Teclas com Erro',
  ];

  const rows = attempts.map((a) => {
    const child = childMap.get(a.childId);
    const activity = getKeyboardActivityLabel(a.lessonId);
    const missedSummary = Object.entries(a.missedKeys ?? {})
      .sort((x, y) => y[1] - x[1])
      .map(([k, count]) => `${k === ' ' ? 'ESPAÇO' : k}:${count}`)
      .join(' | ');

    return [
      new Date(a.timestamp).toLocaleString('pt-BR'),
      child?.name ?? 'Convidado',
      child?.classroom ?? '-',
      activity.title,
      activity.type,
      String(a.accuracy),
      String(a.charsPerMinute),
      String(a.correctChars),
      String(a.mistakes),
      (a.durationMs / 1000).toFixed(2),
      String(a.stars),
      missedSummary || '-',
    ]
      .map((cell) => `"${cell.replace(/"/g, '""')}"`)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
