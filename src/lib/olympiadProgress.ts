/**
 * Progression de l'élève dans la partie Olympiades, gardée dans le navigateur (aucun compte,
 * rien n'est envoyé) : thèmes cochés « fait » et auto-évaluation des exercices.
 */
import { useCallback, useEffect, useState } from 'react';

const THEMES_KEY = 'olymp-themes-done';
const EXERCISES_KEY = 'olymp-exercises';
const CHANGE_EVENT = 'olymp-progress-change';

export type ExerciseResult = 'seul' | 'indication';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Navigation privée ou stockage plein : la progression n'est simplement pas gardée.
  }
}

export function readDoneThemes(): string[] {
  const value = readJson<unknown>(THEMES_KEY, []);
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

export function setThemeDone(themeId: string, done: boolean) {
  const current = new Set(readDoneThemes());
  if (done) current.add(themeId);
  else current.delete(themeId);
  writeJson(THEMES_KEY, [...current]);
}

export function readExerciseResults(): Record<string, ExerciseResult> {
  const value = readJson<unknown>(EXERCISES_KEY, {});
  return value && typeof value === 'object' ? (value as Record<string, ExerciseResult>) : {};
}

export function setExerciseResult(exerciseId: string, result: ExerciseResult | null) {
  const current = readExerciseResults();
  if (result) current[exerciseId] = result;
  else delete current[exerciseId];
  writeJson(EXERCISES_KEY, current);
}

/** Thèmes faits, mis à jour quand on coche une case (même dans un autre onglet). */
export function useDoneThemes() {
  const [done, setDone] = useState<string[]>(() => (typeof window === 'undefined' ? [] : readDoneThemes()));

  useEffect(() => {
    const refresh = () => setDone(readDoneThemes());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const toggle = useCallback((themeId: string, value: boolean) => setThemeDone(themeId, value), []);
  return { done: new Set(done), toggle };
}
