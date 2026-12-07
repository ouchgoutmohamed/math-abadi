import type { Course, DocumentAudience, DocumentCategory, Resource } from '../admin/types';
import { trackEvent } from './analytics';
import { statsService, type StatCounterInput, type StatPreviewFormat } from './firestore';
import { getDocumentLabel, inferDocumentFromTitle, COURSE_PDF_RESOURCE_ID, type DownloadFormat } from './lessonDocuments';
import { scoreToTwenty } from './quiz';

/** Jour local « AAAA-MM-JJ ». */
export function toDayKey(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Uniquement sur le site en ligne : le serveur de développement et les tests n'écrivent rien.
const isStatsEnabled = () => import.meta.env.PROD;

function sendCounters(input: StatCounterInput) {
  if (!isStatsEnabled()) return;
  statsService.incrementCounters(input, toDayKey()).catch((error: { code?: string }) => {
    // Les statistiques ne doivent jamais gêner la navigation.
    console.warn('Statistique non enregistrée :', error?.code || error);
  });
}

type LessonRef = Pick<Course, 'id' | 'title' | 'levelId' | 'cycleId'>;

export function trackLessonVisit(course: LessonRef) {
  sendCounters({ kind: 'visit', courseId: course.id });
  trackEvent('lesson_view', {
    lesson_id: course.id,
    lesson_title: course.title,
    level_id: course.levelId,
    cycle_id: course.cycleId,
  });
}

const FILE_EXTENSIONS: Record<DownloadFormat, string> = { pdf: 'pdf', word: 'docx', latex: 'tex' };

function getDocumentType(course: LessonRef, resource: Resource) {
  const kind: { category: DocumentCategory | ''; audience: DocumentAudience | '' } =
    resource.id === COURSE_PDF_RESOURCE_ID
      ? inferDocumentFromTitle(course.title)
      : { category: resource.category || '', audience: resource.audience || '' };
  return getDocumentLabel(kind.category, kind.audience);
}

/** Ouverture de l'aperçu d'un document (compté à part des téléchargements). */
export function trackDocumentPreview(course: LessonRef, resource: Resource, format: StatPreviewFormat, url: string) {
  sendCounters({ kind: 'preview', courseId: course.id, resourceId: resource.id, format });
  trackEvent('document_preview', {
    file_extension: FILE_EXTENSIONS[format],
    file_name: resource.title,
    link_url: url,
    lesson_id: course.id,
    lesson_title: course.title,
    level_id: course.levelId,
    document_type: getDocumentType(course, resource),
    document_format: format,
  });
}

export function trackDocumentDownload(course: LessonRef, resource: Resource, format: DownloadFormat, url: string) {
  sendCounters({ kind: 'download', courseId: course.id, resourceId: resource.id, format });
  trackEvent('file_download', {
    file_extension: FILE_EXTENSIONS[format],
    file_name: resource.title,
    link_url: url,
    lesson_id: course.id,
    lesson_title: course.title,
    level_id: course.levelId,
    document_type: getDocumentType(course, resource),
    document_format: format,
  });
}

/** Document hors leçon (devoir, examen, ressource) : compté dans Google Analytics. */
interface SectionDocument {
  title: string;
  subtitle?: string;
  downloadUrl: string;
}

export function trackFilePreview(section: string, document: SectionDocument) {
  trackEvent('document_preview', {
    file_name: document.title,
    link_url: document.downloadUrl,
    document_type: document.subtitle || '',
    site_section: section,
  });
}

export function trackFileDownload(section: string, document: SectionDocument) {
  trackEvent('file_download', {
    file_name: document.title,
    link_url: document.downloadUrl,
    document_type: document.subtitle || '',
    site_section: section,
  });
}

/** Ouverture d'une indication (numéro 1 à 3) ou de la correction d'un exercice olympique. */
export function trackExerciseLayer(
  exercise: { id: string; themeId: string; seriesType: string },
  layer: 'hint' | 'solution',
  details: { hintNumber?: number; afterHint?: boolean } = {}
) {
  trackEvent(layer === 'hint' ? 'olymp_hint_open' : 'olymp_solution_open', {
    exercise_id: exercise.id,
    theme_id: exercise.themeId,
    series_type: exercise.seriesType,
    hint_number: details.hintNumber,
    after_hint: details.afterHint,
  });
}

export function trackQuizCompleted(course: LessonRef, quizId: string, quizTitle: string, score: number, total: number) {
  sendCounters({ kind: 'quiz', courseId: course.id, resourceId: quizId, score, total });
  trackEvent('quiz_complete', {
    quiz_id: quizId,
    quiz_title: quizTitle,
    lesson_id: course.id,
    lesson_title: course.title,
    level_id: course.levelId,
    score,
    total,
    note_sur_20: scoreToTwenty(score, total),
  });
}
