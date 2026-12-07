/**
 * Import d'exercices olympiques en JSON (admin) : coller toute une série d'un coup.
 *
 * Format : une liste d'exercices, ou { "exercises": [...] } :
 *   [{ "seriesType": "bon-depart", "title": "Chaussettes", "stars": 1,
 *      "statement": "…", "hints": ["…", "…"], "solution": "…",
 *      "teacherSolution": "…", "grading": "…", "commonMistakes": "…", "durationMin": 10 }]
 * Champs obligatoires : seriesType, statement, solution. Textes en Markdown, LaTeX entre $…$.
 * Les numéros (« order ») manquants suivent l'ordre de la liste, série par série.
 */
import type { OlympiadExercise } from '../admin/types';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_SERIES_TYPE_ORDER,
  isOlympiadSeriesType,
  type OlympiadStars,
} from '../data/olympiadConfig';

export type ImportedExercise = Omit<OlympiadExercise, 'id' | 'themeId' | 'levelId' | 'domain' | 'status'>;

export type OlympiadImportResult = { ok: true; exercises: ImportedExercise[] } | { ok: false; errors: string[] };

const MAX_EXERCISES = 100;

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function clampStars(value: unknown): OlympiadStars {
  const number = Math.round(Number(value));
  return (number >= 1 && number <= 4 ? number : 2) as OlympiadStars;
}

export function parseOlympiadExercisesJson(input: string): OlympiadImportResult {
  // On tolère les balises ```json et le texte autour du bloc.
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
  if (list.length > MAX_EXERCISES) {
    return { ok: false, errors: [`Au plus ${MAX_EXERCISES} exercices par import (${list.length} reçus).`] };
  }

  const errors: string[] = [];
  const counters = new Map<string, number>();
  const exercises: ImportedExercise[] = [];

  list.forEach((raw, index) => {
    const label = `Exercice ${index + 1}`;
    if (!raw || typeof raw !== 'object') {
      errors.push(`${label} : ce n’est pas un objet.`);
      return;
    }
    const item = raw as Record<string, unknown>;
    const seriesType = text(item.seriesType);
    if (!isOlympiadSeriesType(seriesType)) {
      errors.push(`${label} : « seriesType » doit valoir ${OLYMPIAD_SERIES_TYPE_ORDER.join(', ')}.`);
      return;
    }
    const statement = text(item.statement);
    const solution = text(item.solution);
    if (!statement) errors.push(`${label} : « statement » (énoncé) est vide.`);
    if (!solution) errors.push(`${label} : « solution » (correction) est vide.`);
    const hints = Array.isArray(item.hints) ? item.hints.map(text).filter(Boolean) : text(item.hints) ? [text(item.hints)] : [];
    if (hints.length > 3) errors.push(`${label} : 3 indications au plus (${hints.length} reçues).`);
    const competition = text(item.competition);
    if (competition && !(competition in OLYMPIAD_COMPETITIONS)) {
      errors.push(`${label} : compétition « ${competition} » inconnue.`);
    }
    if (!statement || !solution || hints.length > 3) return;

    const next = (counters.get(seriesType) || 0) + 1;
    counters.set(seriesType, next);
    const order = Number.isFinite(Number(item.order)) && Number(item.order) > 0 ? Number(item.order) : next;

    exercises.push({
      seriesType,
      order,
      title: text(item.title),
      stars: clampStars(item.stars),
      statement,
      hints,
      solution,
      teacherSolution: text(item.teacherSolution),
      grading: text(item.grading),
      commonMistakes: text(item.commonMistakes),
      durationMin: Number(item.durationMin) > 0 ? Number(item.durationMin) : 0,
      competition: (competition in OLYMPIAD_COMPETITIONS ? competition : '') as ImportedExercise['competition'],
      year: Number(item.year) > 0 ? Number(item.year) : 0,
      sourceUrl: /^https?:\/\//.test(text(item.sourceUrl)) ? text(item.sourceUrl) : '',
    });
  });

  return errors.length ? { ok: false, errors: errors.slice(0, 8) } : { ok: true, exercises };
}
