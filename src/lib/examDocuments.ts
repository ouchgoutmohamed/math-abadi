import { EXAM_PART_OPTIONS, type Exam, type ExamDocument, type ExamPart } from '../admin/types';

/** Seuls les liens web (http/https) sont affichés. */
function safeUrl(value?: string) {
  const url = value?.trim() || '';
  return /^https?:\/\//i.test(url) ? url : '';
}

/**
 * Documents d'un examen, dans l'ordre Énoncé, Indications, Correction.
 * Un ancien examen (Sujet / Corrigé seulement) donne l'énoncé et la correction en PDF.
 */
export function getExamDocuments(exam: Pick<Exam, 'documents' | 'fileUrl' | 'correctionUrl'>): Array<ExamDocument & { label: string }> {
  const listed = new Map<ExamPart, ExamDocument>();
  for (const document of exam.documents || []) {
    if (!EXAM_PART_OPTIONS.some((option) => option.value === document.part) || listed.has(document.part)) continue;
    const clean = {
      part: document.part,
      pdfUrl: safeUrl(document.pdfUrl),
      wordUrl: safeUrl(document.wordUrl),
      latexUrl: safeUrl(document.latexUrl),
    };
    if (clean.pdfUrl || clean.wordUrl || clean.latexUrl) listed.set(document.part, clean);
  }

  if (listed.size === 0) {
    const fileUrl = safeUrl(exam.fileUrl);
    const correctionUrl = safeUrl(exam.correctionUrl);
    if (fileUrl) listed.set('enonce', { part: 'enonce', pdfUrl: fileUrl });
    if (correctionUrl) listed.set('corrige', { part: 'corrige', pdfUrl: correctionUrl });
  }

  return EXAM_PART_OPTIONS.filter((option) => listed.has(option.value)).map((option) => ({
    ...listed.get(option.value)!,
    label: option.label,
  }));
}

/** Anciens champs « Sujet » et « Corrigé », gardés pour les listes qui n'ont qu'un bouton. */
export function getLegacyExamLinks(documents: ExamDocument[]) {
  const main = (document?: ExamDocument) => document?.pdfUrl || document?.wordUrl || document?.latexUrl || '';
  return {
    fileUrl: main(documents.find((document) => document.part === 'enonce')),
    correctionUrl: main(documents.find((document) => document.part === 'corrige')),
  };
}
