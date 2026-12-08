/**
 * Recherche du site : leçons, devoirs, examens et thèmes d'olympiades, par mots
 * (sans tenir compte des accents ni des majuscules).
 */
import type { Course, Exam, Exercise, OlympiadTheme } from '../admin/types';
import { getAcademicLevel } from '../data/academicConfig';
import { getOlympiadLevel, olympiadThemePath } from '../data/olympiadConfig';
import { EXAM_CATEGORIES, getExamCategory } from './examCategories';
import { devoirPath, getItemSection, getSectionLabel, lessonPath } from './seoRoutes';

export type SearchKind = 'lecon' | 'devoir' | 'examen' | 'olympiade';

export interface SearchItem {
  kind: SearchKind;
  title: string;
  /** Niveau, rubrique… */
  detail: string;
  path: string;
  /** Texte où chercher (titre, mots-clés, niveau). */
  haystack: string;
}

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
  lecon: 'Leçon',
  devoir: 'Devoir',
  examen: 'Examen',
  olympiade: 'Olympiades',
};

export function normalizeSearch(text: string) {
  return (text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ℕ/g, 'n')
    .replace(/ℤ/g, 'z')
    .replace(/ℝ/g, 'r')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function item(kind: SearchKind, title: string, detail: string, path: string, extra: string[] = []): SearchItem {
  return { kind, title, detail, path, haystack: normalizeSearch([title, detail, SEARCH_KIND_LABELS[kind], ...extra].join(' ')) };
}

export function buildSearchIndex(data: {
  courses: Course[];
  exercises: Exercise[];
  exams: Exam[];
  themes: OlympiadTheme[];
}): SearchItem[] {
  return [
    ...data.courses.map((course) =>
      item('lecon', course.title, getSectionLabel(getItemSection(course)), lessonPath(course), course.keywords || [])
    ),
    ...data.exercises.map((exercise) =>
      item('devoir', exercise.title, getSectionLabel(getItemSection(exercise)), devoirPath(exercise), [exercise.description || ''])
    ),
    ...data.exams.map((exam) => {
      const config = EXAM_CATEGORIES[getExamCategory(exam)];
      return item(
        'examen',
        exam.title,
        [config.label, getAcademicLevel(exam.levelId)?.name, exam.year ? String(exam.year) : ''].filter(Boolean).join(' · '),
        config.publicPath,
        [exam.organizer || '']
      );
    }),
    ...data.themes.map((theme) =>
      item('olympiade', theme.title, `Olympiades · ${getOlympiadLevel(theme.levelId)?.name || theme.levelId}`, olympiadThemePath(theme), theme.keywords || [])
    ),
  ];
}

/** Les résultats qui contiennent tous les mots cherchés ; ceux dont le titre commence par la recherche d'abord. */
export function searchSite(index: SearchItem[], query: string, limit = 8): SearchItem[] {
  const normalized = normalizeSearch(query);
  if (normalized.length < 2) return [];
  const words = normalized.split(' ');
  const score = (entry: SearchItem) => {
    const title = normalizeSearch(entry.title);
    if (title.startsWith(normalized)) return 0;
    if (title.includes(normalized)) return 1;
    if (words.every((word) => title.includes(word))) return 2;
    return 3;
  };
  return index
    .filter((entry) => words.every((word) => entry.haystack.includes(word)))
    .map((entry) => ({ entry, rank: score(entry) }))
    .sort((left, right) => left.rank - right.rank || left.entry.title.localeCompare(right.entry.title, 'fr', { numeric: true }))
    .slice(0, limit)
    .map(({ entry }) => entry);
}
