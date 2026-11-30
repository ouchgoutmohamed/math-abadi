import type { Course } from '../admin/types';

/**
 * Numéro de chapitre écrit dans la description du cours :
 * « Chapitre 4 – 1ère année Bac Sciences Mathématiques : Barycentre. Au programme : … ».
 */
export function getChapterNumber(course: Pick<Course, 'description'>): number | null {
  const match = (course.description || '').match(/chapitre\s+(\d{1,3})/i);
  return match ? Number(match[1]) : null;
}

/**
 * Courte présentation d'une leçon : ses mots-clés, sinon la partie « Au programme : … »
 * de la description, sinon la description sans l'en-tête « Chapitre N – niveau : ».
 */
export function getLessonSummary(course: Pick<Course, 'description' | 'keywords' | 'title'>): {
  text: string;
  isProgramme: boolean;
} {
  const keywords = (course.keywords || []).map((keyword) => keyword.trim()).filter(Boolean);
  if (keywords.length > 0) {
    return { text: keywords.join(' · '), isProgramme: true };
  }

  const description = (course.description || '').trim();
  const programme = description.match(/au programme\s*:\s*(.+)$/is);
  if (programme) {
    return { text: programme[1].trim().replace(/\.$/, ''), isProgramme: true };
  }

  const text = description.replace(/^chapitre\s+\d+\s*[–—-][^:]*:\s*/i, '').trim().replace(/\.$/, '');
  // « Chapitre 2 – 2e année Bac … : Dérivation. » n'apporte rien de plus que le titre.
  return { text: text === course.title ? '' : text, isProgramme: false };
}

/** Ordre du programme : numéro de chapitre, puis titre. Les leçons sans numéro viennent après. */
export function sortLessons<T extends Pick<Course, 'title' | 'description'>>(courses: T[]): T[] {
  return [...courses].sort((left, right) => {
    const a = getChapterNumber(left);
    const b = getChapterNumber(right);
    if (a !== null && b !== null && a !== b) return a - b;
    if (a !== null && b === null) return -1;
    if (a === null && b !== null) return 1;
    return left.title.localeCompare(right.title, 'fr');
  });
}
