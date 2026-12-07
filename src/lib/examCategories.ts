import type { Exam, ExamCategory } from '../admin/types';

export interface ExamCategoryConfig {
  category: ExamCategory;
  /** Libellé du menu et titre de la page publique. */
  label: string;
  publicPath: string;
  adminPath: string;
  eyebrow: string;
  description: string;
  seoDescription: string;
  emptyMessage: string;
  searchPlaceholder: string;
  /** Mot pour un élément : « examen », « sujet d'olympiade »… */
  itemLabel: string;
  adminTitle: string;
  adminDescription: string;
  addLabel: string;
  /** Champ « organisateur » affiché dans l'admin (olympiades et concours). */
  organizerLabel?: string;
  organizerPlaceholder?: string;
}

export const EXAM_CATEGORIES: Record<ExamCategory, ExamCategoryConfig> = {
  national: {
    category: 'national',
    label: 'Examens nationaux',
    publicPath: '/exams',
    adminPath: '/admin/exams',
    eyebrow: 'Examens',
    description: 'Sujets d’examens régionaux et nationaux avec leurs corrigés, classés par niveau et par filière.',
    seoDescription: 'Sujets et corrections des examens nationaux et régionaux de mathématiques, publiés sur Abadi Maths.',
    emptyMessage: 'Les sujets d’examens nationaux seront bientôt disponibles.',
    searchPlaceholder: 'Rechercher un examen...',
    itemLabel: 'examen',
    adminTitle: 'Examens nationaux',
    adminDescription: 'Sujets d’examens régionaux et nationaux et leurs corrections.',
    addLabel: 'Ajouter un examen',
  },
  olympiade: {
    category: 'olympiade',
    label: 'Annales des olympiades',
    publicPath: '/olympiades/annales',
    adminPath: '/admin/olympiades',
    eyebrow: 'Olympiades',
    description: 'Sujets réels des olympiades de mathématiques (MMC Junior, olympiades nationales, PAMO, IMO…) avec leurs corrigés.',
    seoDescription: 'Sujets et corrigés des olympiades de mathématiques, du collège au lycée, sur Abadi Maths.',
    emptyMessage: 'Les sujets d’olympiades seront bientôt disponibles.',
    searchPlaceholder: 'Rechercher un sujet d’olympiade...',
    itemLabel: 'sujet d’olympiade',
    adminTitle: 'Annales des olympiades',
    adminDescription: 'Sujets réels d’olympiades (liens officiels) et leurs corrigés : ils forment la page Annales.',
    addLabel: 'Ajouter un sujet d’olympiade',
    organizerLabel: 'Étape ou organisateur',
    organizerPlaceholder: 'Olympiades nationales – 1er tour',
  },
  concours: {
    category: 'concours',
    label: 'Préparation au concours',
    publicPath: '/concours',
    adminPath: '/admin/concours',
    eyebrow: 'Concours',
    description: 'Sujets des concours d’accès aux grandes écoles (ENSA, ENSAM, Médecine, CPGE…) avec leurs corrigés.',
    seoDescription: 'Préparation aux concours d’accès aux grandes écoles marocaines : sujets et corrigés de mathématiques.',
    emptyMessage: 'Les sujets de concours seront bientôt disponibles.',
    searchPlaceholder: 'Rechercher un concours...',
    itemLabel: 'sujet de concours',
    adminTitle: 'Préparation au concours',
    adminDescription: 'Sujets de concours d’accès aux grandes écoles et leurs corrigés.',
    addLabel: 'Ajouter un sujet de concours',
    organizerLabel: 'Concours ou école',
    organizerPlaceholder: 'ENSA, ENSAM, Médecine, CPGE…',
  },
};

/** Les examens enregistrés avant l'ajout des rubriques sont des examens nationaux. */
export function getExamCategory(exam: Pick<Exam, 'category'>): ExamCategory {
  return exam.category || 'national';
}

export function isExamInCategory(exam: Pick<Exam, 'category'>, category: ExamCategory) {
  return getExamCategory(exam) === category;
}
