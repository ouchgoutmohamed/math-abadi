/**
 * Tests blancs des olympiades : lecture des exercices collés en JSON (admin) et séance de
 * l'élève (chrono, notes d'auto-évaluation) gardée dans le navigateur, pour fermer et revenir.
 */
import type { OlympiadExercise, OlympiadMockTest, OlympiadMockTestExercise } from '../admin/types';

export const MAX_MOCK_TEST_EXERCISES = 8;

export type MockTestExercisesResult = { ok: true; exercises: OlympiadMockTestExercise[] } | { ok: false; errors: string[] };

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Format : une liste, ou { "exercises": [...] }, d'objets
 *   { "title": "…", "statement": "…", "hints": ["…"], "solution": "…", "grading": "…", "themeId": "…" }
 * Champs obligatoires : statement et solution ; 3 indications au plus.
 */
export function parseMockTestExercisesJson(input: string): MockTestExercisesResult {
  const cleaned = input.replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return { ok: false, errors: ['Aucun JSON trouvé : colle une liste [ … ] d’exercices.'] };

  let data: unknown;
  try {
    data = JSON.parse(cleaned.slice(start));
  } catch (error) {
    return { ok: false, errors: [`JSON invalide : ${error instanceof Error ? error.message : String(error)}`] };
  }

  const list = Array.isArray(data) ? data : (data as { exercises?: unknown })?.exercises;
  if (!Array.isArray(list) || list.length === 0) {
    return { ok: false, errors: ['Le JSON doit être une liste d’exercices, ou un objet { "exercises": [ … ] }.'] };
  }
  if (list.length > MAX_MOCK_TEST_EXERCISES) {
    return { ok: false, errors: [`Au plus ${MAX_MOCK_TEST_EXERCISES} exercices par test (${list.length} reçus).`] };
  }

  const errors: string[] = [];
  const exercises: OlympiadMockTestExercise[] = [];
  list.forEach((raw, index) => {
    const label = `Exercice ${index + 1}`;
    const item = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
    if (!item) {
      errors.push(`${label} : ce n’est pas un objet.`);
      return;
    }
    const statement = text(item.statement);
    const solution = text(item.solution);
    const hints = Array.isArray(item.hints) ? item.hints.map(text).filter(Boolean) : text(item.hints) ? [text(item.hints)] : [];
    if (!statement) errors.push(`${label} : « statement » (énoncé) est vide.`);
    if (!solution) errors.push(`${label} : « solution » (correction) est vide.`);
    if (hints.length > 3) errors.push(`${label} : 3 indications au plus (${hints.length} reçues).`);
    if (!statement || !solution || hints.length > 3) return;
    exercises.push({
      title: text(item.title),
      statement,
      hints,
      solution,
      grading: text(item.grading),
      themeId: text(item.themeId),
    });
  });

  return errors.length ? { ok: false, errors: errors.slice(0, 8) } : { ok: true, exercises };
}

/** « 2 h 30 », « 45 min », « 1 h ». */
export function formatDurationMin(minutes: number) {
  const total = Math.max(0, Math.round(minutes || 0));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, '0')}` : `${hours} h`;
}

/** Chrono « 01:23:45 » (les secondes négatives comptent comme 0). */
export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const parts = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':');
}

/** L'exercice d'un test blanc, présenté avec la carte « 3 couches » des séries. */
export function mockTestCardExercise(test: OlympiadMockTest, exercise: OlympiadMockTestExercise, index: number): OlympiadExercise {
  return {
    id: `${test.id}-${index + 1}`,
    themeId: exercise.themeId || '',
    levelId: test.levelId,
    // Champ obligatoire du type, sans effet sur la carte (un test blanc mélange les domaines).
    domain: 'combinatoire',
    seriesType: 'test-blanc',
    order: index + 1,
    title: exercise.title,
    stars: 3,
    statement: exercise.statement,
    hints: exercise.hints || [],
    solution: exercise.solution,
    grading: exercise.grading,
    status: test.status,
  };
}

// ---------- Séance de l'élève (navigateur) ----------

export interface MockTestSession {
  /** Début du chrono (ms depuis 1970). */
  startedAt: number;
  /** Fin, quand l'élève a cliqué « Terminer ». */
  finishedAt?: number;
  /** Note d'auto-évaluation de chaque exercice (null = pas encore notée). */
  scores: Array<number | null>;
}

const SESSION_PREFIX = 'olymp-mock-';

export function readMockTestSession(testId: string): MockTestSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_PREFIX + testId);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<MockTestSession>;
    if (typeof value.startedAt !== 'number') return null;
    return {
      startedAt: value.startedAt,
      finishedAt: typeof value.finishedAt === 'number' ? value.finishedAt : undefined,
      scores: Array.isArray(value.scores) ? value.scores.map((score) => (typeof score === 'number' ? score : null)) : [],
    };
  } catch {
    return null;
  }
}

export function writeMockTestSession(testId: string, session: MockTestSession | null) {
  try {
    if (session) window.localStorage.setItem(SESSION_PREFIX + testId, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_PREFIX + testId);
  } catch {
    // Navigation privée ou stockage plein : la séance n'est simplement pas gardée.
  }
}
