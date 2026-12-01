import type { Course, Resource } from '../types';
import type { StatCounter, StatFormat } from '../../lib/firestore';
import { COURSE_PDF_RESOURCE_ID, getDocumentLabel, inferDocumentFromTitle } from '../../lib/lessonDocuments';
import { getLevelLabel } from '../../data/academicConfig';
import { parseQuizJson, scoreToTwenty, toPlainText } from '../../lib/quiz';

export type FormatCounts = Record<StatFormat, number>;

export interface DocumentStats {
  key: string;
  courseId: string;
  resourceId: string;
  /** « Cours élève », « Résumé professeur », « Exercices »… */
  label: string;
  title: string;
  courseTitle: string;
  levelId: string;
  /** Ouvertures de l'aperçu (PDF ou Word). */
  previews: number;
  /** Téléchargements. */
  total: number;
  formats: FormatCounts;
}

export interface LessonStats {
  courseId: string;
  title: string;
  levelId: string;
  levelLabel: string;
  visits: number;
  previews: number;
  downloads: number;
  plays: number;
  formats: FormatCounts;
  documents: DocumentStats[];
}

export interface QuizStats {
  resourceId: string;
  courseId: string;
  title: string;
  courseTitle: string;
  levelId: string;
  plays: number;
  /** Note moyenne sur 20 (null si aucune partie). */
  averageNote: number | null;
}

export interface StatsSummary {
  totals: { previews: number; downloads: number; visits: number; plays: number; averageNote: number | null };
  lessons: LessonStats[];
  topDocuments: DocumentStats[];
  quizzes: QuizStats[];
}

const emptyFormats = (): FormatCounts => ({ pdf: 0, word: 0, latex: 0 });

function roundNote(value: number) {
  return Math.round(value * 10) / 10;
}

/**
 * Regroupe les compteurs (déjà filtrés par période) par leçon, document et jeu.
 * Le niveau d'un compteur est celui de sa leçon aujourd'hui.
 */
export function aggregateStats(
  counters: StatCounter[],
  options: { courses: Course[]; resources: Resource[]; levelId?: string }
): StatsSummary {
  const courseMap = new Map(options.courses.map((course) => [course.id, course]));
  const resourceMap = new Map(options.resources.map((resource) => [resource.id, resource]));
  const lessons = new Map<string, LessonStats & { documentMap: Map<string, DocumentStats> }>();
  const quizzes = new Map<string, QuizStats & { noteSum: number }>();
  const totals = { previews: 0, downloads: 0, visits: 0, plays: 0, noteSum: 0 };

  for (const counter of counters) {
    const count = typeof counter.count === 'number' && counter.count > 0 ? counter.count : 0;
    if (!count || !counter.courseId) continue;

    const course = courseMap.get(counter.courseId);
    const levelId = course?.levelId || '';
    if (options.levelId && levelId !== options.levelId) continue;

    let lesson = lessons.get(counter.courseId);
    if (!lesson) {
      lesson = {
        courseId: counter.courseId,
        title: course?.title || 'Leçon supprimée',
        levelId,
        levelLabel: levelId ? getLevelLabel(levelId) : '—',
        visits: 0,
        previews: 0,
        downloads: 0,
        plays: 0,
        formats: emptyFormats(),
        documents: [],
        documentMap: new Map(),
      };
      lessons.set(counter.courseId, lesson);
    }

    if (counter.kind === 'visit') {
      lesson.visits += count;
      totals.visits += count;
      continue;
    }

    const isDocumentCounter =
      (counter.kind === 'download' || counter.kind === 'preview') &&
      counter.resourceId &&
      counter.format &&
      counter.format in lesson.formats;
    if (isDocumentCounter) {
      let document = lesson.documentMap.get(counter.resourceId);
      if (!document) {
        const resource = resourceMap.get(counter.resourceId);
        let label = 'Document supprimé';
        let title = '';
        if (counter.resourceId === COURSE_PDF_RESOURCE_ID) {
          const inferred = inferDocumentFromTitle(course?.title || '');
          label = getDocumentLabel(inferred.category, inferred.audience);
          title = 'PDF de la fiche du cours';
        } else if (resource) {
          label = getDocumentLabel(resource.category, resource.audience);
          title = resource.title;
        }
        document = {
          key: `${counter.courseId}:${counter.resourceId}`,
          courseId: counter.courseId,
          resourceId: counter.resourceId,
          label,
          title,
          courseTitle: lesson.title,
          levelId,
          previews: 0,
          total: 0,
          formats: emptyFormats(),
        };
        lesson.documentMap.set(counter.resourceId, document);
      }

      if (counter.kind === 'preview') {
        // Un aperçu n'est pas un téléchargement : compté à part.
        lesson.previews += count;
        totals.previews += count;
        document.previews += count;
      } else {
        lesson.downloads += count;
        lesson.formats[counter.format] += count;
        totals.downloads += count;
        document.total += count;
        document.formats[counter.format] += count;
      }
      continue;
    }

    if (counter.kind === 'quiz' && counter.resourceId && typeof counter.score === 'number' && typeof counter.total === 'number' && counter.total > 0) {
      const note = scoreToTwenty(counter.score, counter.total);
      lesson.plays += count;
      totals.plays += count;
      totals.noteSum += note * count;

      let quiz = quizzes.get(counter.resourceId);
      if (!quiz) {
        const resource = resourceMap.get(counter.resourceId);
        const parsed = resource ? parseQuizJson(resource.quizJson) : null;
        quiz = {
          resourceId: counter.resourceId,
          courseId: counter.courseId,
          title: toPlainText(resource?.title || (parsed && parsed.ok ? parsed.quiz.title : '')) || 'Jeu supprimé',
          courseTitle: lesson.title,
          levelId,
          plays: 0,
          averageNote: null,
          noteSum: 0,
        };
        quizzes.set(counter.resourceId, quiz);
      }
      quiz.plays += count;
      quiz.noteSum += note * count;
    }
  }

  const lessonList: LessonStats[] = [...lessons.values()]
    .map(({ documentMap, ...lesson }) => ({
      ...lesson,
      documents: [...documentMap.values()].sort(
        (a, b) => b.total - a.total || b.previews - a.previews || a.label.localeCompare(b.label, 'fr')
      ),
    }))
    .sort(
      (a, b) =>
        b.visits + b.previews + b.downloads - (a.visits + a.previews + a.downloads) || a.title.localeCompare(b.title, 'fr')
    );

  const topDocuments = lessonList
    .flatMap((lesson) => lesson.documents)
    .filter((document) => document.total > 0)
    .sort((a, b) => b.total - a.total || a.courseTitle.localeCompare(b.courseTitle, 'fr'))
    .slice(0, 10);

  const quizList: QuizStats[] = [...quizzes.values()]
    .map(({ noteSum, ...quiz }) => ({ ...quiz, averageNote: quiz.plays ? roundNote(noteSum / quiz.plays) : null }))
    .sort((a, b) => b.plays - a.plays || a.title.localeCompare(b.title, 'fr'));

  return {
    totals: {
      previews: totals.previews,
      downloads: totals.downloads,
      visits: totals.visits,
      plays: totals.plays,
      averageNote: totals.plays ? roundNote(totals.noteSum / totals.plays) : null,
    },
    lessons: lessonList,
    topDocuments,
    quizzes: quizList,
  };
}

/** Bornes « AAAA-MM-JJ » des N derniers jours, aujourd'hui compris. */
export function getPeriodRange(days: number, today: Date = new Date()) {
  const toKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1));
  return { from: toKey(start), to: toKey(today) };
}
