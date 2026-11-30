import {
  DOCUMENT_CATEGORY_OPTIONS,
  isLessonDocument,
  type Course,
  type DocumentAudience,
  type DocumentCategory,
  type Resource,
} from '../admin/types';

/** Identifiant de la ligne « PDF du cours » (champ pdfUrl du cours) dans « Documents de la leçon ». */
export const COURSE_PDF_RESOURCE_ID = 'course-pdf';

export type DownloadFormat = 'pdf' | 'word' | 'latex';

export const DOWNLOAD_FORMATS: Array<{ format: DownloadFormat; key: 'pdfUrl' | 'wordUrl' | 'latexUrl'; label: string }> = [
  { format: 'pdf', key: 'pdfUrl', label: 'PDF' },
  { format: 'word', key: 'wordUrl', label: 'Word' },
  { format: 'latex', key: 'latexUrl', label: 'LaTeX' },
];

export function getCategoryLabel(category?: DocumentCategory | '') {
  return DOCUMENT_CATEGORY_OPTIONS.find((option) => option.value === category)?.label || 'Document';
}

const AUDIENCE_SUFFIX: Record<DocumentAudience, string> = {
  eleve: 'élève',
  professeur: 'professeur',
  tous: '',
};

/** « Cours élève », « Résumé professeur », « Exercices », « Exercices corrigés »… */
export function getDocumentLabel(category?: DocumentCategory | '', audience?: DocumentAudience | '') {
  const label = getCategoryLabel(category);
  const suffix = audience ? AUDIENCE_SUFFIX[audience] : '';
  return suffix ? `${label} ${suffix}` : label;
}

/**
 * Devine le type et la version d'un document d'après le titre du cours :
 * « Barycentre – Cours (version élève) », « Limites – Série 1 (exercices) »…
 */
export function inferDocumentFromTitle(title: string): { category: DocumentCategory; audience: DocumentAudience | '' } {
  const text = title.toLowerCase();
  const audience: DocumentAudience | '' = /version\s+[ée]l[èe]ve/.test(text)
    ? 'eleve'
    : /version\s+prof/.test(text)
      ? 'professeur'
      : '';

  let category: DocumentCategory = 'cours';
  if (/corrig/.test(text)) category = 'exercices-corriges';
  else if (/ardoise/.test(text)) category = 'ardoise';
  else if (/s[ée]rie|exercice/.test(text)) category = 'exercices';
  else if (/r[ée]sum[ée]/.test(text)) category = 'resume';
  else if (/[ée]valuation|contr[ôo]le/.test(text)) category = 'evaluation';

  return { category, audience };
}

/**
 * Le PDF enregistré sur le cours (bouton « Télécharger le PDF » des anciennes pages) devient
 * une ligne de « Documents de la leçon », sauf si la leçon a déjà ce fichier ou un document
 * classé du même type (pour ne pas afficher deux lignes « Cours »).
 */
export function buildCoursePdfDocument(course: Course, lessonDocuments: Resource[]): Resource | null {
  const pdfUrl = course.pdfUrl?.trim();
  const { category } = inferDocumentFromTitle(course.title || '');
  if (
    !pdfUrl ||
    lessonDocuments.some((resource) => resource.pdfUrl === pdfUrl || resource.category === category)
  ) {
    return null;
  }

  return {
    id: COURSE_PDF_RESOURCE_ID,
    title: course.title,
    description: '',
    type: 'pdf',
    status: 'published',
    courseId: course.id,
    cycleId: course.cycleId,
    levelId: course.levelId,
    category,
    // Version non précisée : la ligne reste visible pour les élèves comme pour les professeurs.
    audience: '',
    pdfUrl,
  };
}

/** Documents classés de la leçon, plus le PDF du cours s'il n'y figure pas déjà. */
export function getLessonDocuments(course: Course, resources: Resource[]) {
  const documents = resources.filter(isLessonDocument);
  const coursePdf = buildCoursePdfDocument(course, documents);
  return coursePdf ? [...documents, coursePdf] : documents;
}
