import type { Timestamp } from 'firebase/firestore';
import type {
  OlympiadCompetition,
  OlympiadDocumentType,
  OlympiadDomain,
  OlympiadFileVariant,
  OlympiadLevelId,
  OlympiadSeriesType,
  OlympiadStars,
} from '../data/olympiadConfig';

export type FirestoreDate = Timestamp | Date | string | null | undefined;
export type PublishStatus = 'draft' | 'published';
export type DifficultyLevel = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Expert';
export type ResourceKind = 'pdf' | 'image' | 'video' | 'link' | 'exam' | 'quiz';
export type MediaKind = 'image' | 'pdf' | 'video' | 'other';
export type ExamSession = 'normale' | 'rattrapage' | 'blanc';
export type UserRole = 'admin' | 'user';

export interface BaseEntity {
  id: string;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface Cycle extends BaseEntity {
  name: string;
  description: string;
  order: number;
  isActive: boolean;
}

export interface Level extends BaseEntity {
  name: string;
  description: string;
  cycleId: string;
  order: number;
  isActive: boolean;
}

export interface Chapter extends BaseEntity {
  title: string;
  description: string;
  cycleId: string;
  levelId: string;
  order: number;
  isActive?: boolean;
}

export interface Filiere extends BaseEntity {
  name: string;
  /** Nom court pour les menus et les filtres (SM, SE, LSH…). */
  shortName?: string;
  description: string;
  levelIds: string[];
  isActive: boolean;
  order: number;
}

export interface Subject extends BaseEntity {
  name: string;
  description: string;
  isActive: boolean;
  order: number;
}

export interface Course extends BaseEntity {
  title: string;
  description: string;
  content: string;
  cycleId: string;
  levelId: string;
  chapterId?: string;
  filiereId?: string;
  filiereIds?: string[];
  status: PublishStatus;
  difficulty: DifficultyLevel;
  duration: string;
  youtubeUrl?: string;
  pdfUrl?: string;
  pdfPath?: string;
  coverImageUrl?: string;
  coverImagePath?: string;
  objectives: string[];
  tags: string[];
  /** Mots-clés affichés sous le titre de la leçon (ex. PGCD, PPCM, nombres premiers). */
  keywords?: string[];
  authorId?: string;
  authorName?: string;
}

export interface Resource extends BaseEntity {
  title: string;
  description: string;
  type: ResourceKind;
  status: PublishStatus;
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  filiereIds?: string[];
  chapterId?: string;
  courseId?: string;
  fileUrl?: string;
  imageUrl?: string;
  externalUrl?: string;
  filePath?: string;
  size?: string;
  /** Classement dans le tableau « Documents de la leçon » (optionnel : anciennes ressources). */
  category?: DocumentCategory | '';
  audience?: DocumentAudience | '';
  pdfUrl?: string;
  wordUrl?: string;
  latexUrl?: string;
  /** Jeu QCM (type « quiz ») : le JSON du jeu, tel que saisi dans l'admin. */
  quizJson?: string;
  /** Partie du site : « cours » (par défaut, champ absent) ou « olympiades » (courseId = identifiant du thème). */
  section?: 'cours' | 'olympiades';
  /** Olympiades : fiche méthode, type de série ou guide de séance. */
  seriesType?: OlympiadDocumentType | '';
  /** Olympiades : énoncés, énoncés + indications, corrigé élève, corrigé professeur. */
  fileVariant?: OlympiadFileVariant | '';
}

/** Thème olympique : l'équivalent d'une leçon (collection « olympiadThemes »). */
export interface OlympiadTheme extends BaseEntity {
  title: string;
  titleAr?: string;
  levelId: OlympiadLevelId;
  domain: OlympiadDomain;
  /** Ordre dans le domaine (1, 2, 3…). */
  order: number;
  stars: OlympiadStars;
  /** Mots-clés affichés sous le titre. */
  keywords: string[];
  competitions: OlympiadCompetition[];
  /** Deux lignes de présentation (Markdown + LaTeX). */
  summary?: string;
  /** Thèmes liés (identifiants). */
  relatedThemeIds?: string[];
  /** Durée indicative, en séances. */
  sessions?: number;
  /** Conseils d'animation (version professeur). */
  teacherNotes?: string;
  status: PublishStatus;
}

/**
 * Exercice olympique en 3 couches (collection « olympiadExercises ») :
 * énoncé, indications progressives, correction ; plus le corrigé professeur.
 */
export interface OlympiadExercise extends BaseEntity {
  themeId: string;
  /** Copiés du thème : filtres de l'admin. */
  levelId: OlympiadLevelId;
  domain: OlympiadDomain;
  seriesType: OlympiadSeriesType;
  /** Numéro dans la série. */
  order: number;
  title?: string;
  stars: OlympiadStars;
  statement: string;
  /** De 0 à 3 indications, de la piste à « presque la solution ». */
  hints: string[];
  solution: string;
  teacherSolution?: string;
  grading?: string;
  commonMistakes?: string;
  durationMin?: number;
  /** Annales : compétition, année et lien officiel. */
  competition?: OlympiadCompetition | '';
  year?: number;
  sourceUrl?: string;
  status: PublishStatus;
}

/** Un exercice d'un test blanc : énoncé, indications et correction, rangés dans le test. */
export interface OlympiadMockTestExercise {
  title?: string;
  statement: string;
  hints: string[];
  solution: string;
  grading?: string;
  /** Thème à revoir si l'exercice est raté (facultatif). */
  themeId?: string;
}

/** Test blanc chronométré d'un niveau (`olympiadMockTests`), au format de l'épreuve. */
export interface OlympiadMockTest extends BaseEntity {
  levelId: OlympiadLevelId;
  /** Numéro dans le niveau : /olympiades/tests-blancs/beta/1. */
  number: number;
  title: string;
  competition?: OlympiadCompetition | '';
  /** « 4 exercices, 2 h 30, sans calculatrice » : à vérifier chaque année. */
  format: string;
  durationMin: number;
  pointsPerExercise: number;
  instructions?: string;
  exercises: OlympiadMockTestExercise[];
  status: PublishStatus;
}

/**
 * Échéance d'une compétition (`competitionEvents`) : inscriptions et épreuve.
 * Dates au format AAAA-MM-JJ ; à vérifier chaque année sur le site officiel.
 */
export interface CompetitionEvent extends BaseEntity {
  competition: OlympiadCompetition;
  /** « Épreuve régionale », « Finale nationale »… */
  title: string;
  levels: OlympiadLevelId[];
  registrationStart?: string;
  registrationEnd?: string;
  examDate: string;
  /** Dernier jour, pour une épreuve sur plusieurs jours. */
  examEndDate?: string;
  location?: string;
  officialUrl?: string;
  notes?: string;
  /** Date de la dernière vérification des informations. */
  verifiedAt?: string;
  status: PublishStatus;
}

export type DocumentCategory =
  | 'cours'
  | 'resume'
  | 'exercices-depart'
  | 'exercices-depart-corriges'
  | 'exercices'
  | 'exercices-corriges'
  | 'exercices-plus-loin'
  | 'exercices-plus-loin-corriges'
  | 'ardoise'
  | 'evaluation'
  | 'autre';

export type DocumentAudience = 'eleve' | 'professeur' | 'tous';

export const DOCUMENT_CATEGORY_OPTIONS: Array<{ value: DocumentCategory; label: string }> = [
  { value: 'cours', label: 'Cours' },
  { value: 'resume', label: 'Résumé' },
  { value: 'exercices-depart', label: 'Exercices pour un bon départ' },
  { value: 'exercices-depart-corriges', label: 'Exercices pour un bon départ – corrigés' },
  { value: 'exercices', label: 'Exercices' },
  { value: 'exercices-corriges', label: 'Exercices corrigés' },
  { value: 'exercices-plus-loin', label: 'Exercices pour aller plus loin' },
  { value: 'exercices-plus-loin-corriges', label: 'Exercices pour aller plus loin – corrigés' },
  { value: 'ardoise', label: 'Exercices type ardoise' },
  { value: 'evaluation', label: 'Évaluation' },
  { value: 'autre', label: 'Autre document' },
];

export const DOCUMENT_AUDIENCE_OPTIONS: Array<{ value: DocumentAudience; label: string }> = [
  { value: 'eleve', label: 'Version élève' },
  { value: 'professeur', label: 'Version professeur' },
  { value: 'tous', label: 'Commune (élève et professeur)' },
];

/** Vrai si la ressource possède au moins un lien téléchargeable. */
export function hasResourceLink(resource: Resource) {
  return Boolean(
    resource.fileUrl || resource.externalUrl || resource.pdfUrl || resource.wordUrl || resource.latexUrl
  );
}

/** Premier lien disponible, pour les listes qui n'affichent qu'un bouton. */
export function getPrimaryResourceLink(resource: Resource) {
  return resource.fileUrl || resource.externalUrl || resource.pdfUrl || resource.wordUrl || resource.latexUrl || '';
}

/** Ressource à afficher dans le tableau « Documents de la leçon ». */
export function isLessonDocument(resource: Resource) {
  return Boolean(resource.category && (resource.pdfUrl || resource.wordUrl || resource.latexUrl));
}

export interface Exercise extends BaseEntity {
  title: string;
  description: string;
  status: PublishStatus;
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  filiereIds?: string[];
  chapterId?: string;
  courseId?: string;
  difficulty: DifficultyLevel;
  count: number;
  level: string;
  fileUrl?: string;
  correctionUrl?: string;
  filePath?: string;
  correctionPath?: string;
  /** Documents du devoir : devoir maison, devoir surveillé (versions 1, 2…), énoncé et corrigé, en PDF, Word, LaTeX. */
  documents?: DevoirDocument[];
}

export type DevoirKind = 'maison' | 'surveille' | 'autre';
export type DevoirPart = 'enonce' | 'corrige';

export interface DevoirDocument {
  kind: DevoirKind;
  /** 1, 2, 3… */
  version: number;
  part: DevoirPart;
  /** Nom affiché pour le type « Autre » (« Devoir de synthèse », « Bonus »…). */
  label?: string;
  pdfUrl?: string;
  wordUrl?: string;
  latexUrl?: string;
}

export const DEVOIR_KIND_OPTIONS: Array<{ value: DevoirKind; label: string }> = [
  { value: 'maison', label: 'Devoir maison' },
  { value: 'surveille', label: 'Devoir surveillé' },
  { value: 'autre', label: 'Autre' },
];

export const DEVOIR_PART_OPTIONS: Array<{ value: DevoirPart; label: string }> = [
  { value: 'enonce', label: 'Énoncé' },
  { value: 'corrige', label: 'Corrigé' },
];

export interface Exam extends BaseEntity {
  title: string;
  description: string;
  status: PublishStatus;
  cycleId: string;
  levelId: string;
  filiereId?: string;
  filiereIds?: string[];
  subjectId?: string;
  year: number;
  session: ExamSession;
  subject: string;
  /** Rubrique : examen national (par défaut), olympiade ou préparation au concours. */
  category?: ExamCategory;
  /** Olympiades et concours : organisateur ou concours (ENSA, Médecine, 1er tour…). */
  organizer?: string;
  fileUrl?: string;
  correctionUrl?: string;
  filePath?: string;
  correctionPath?: string;
  /** Énoncé, indications et correction, chacun en PDF, Word et LaTeX. */
  documents?: ExamDocument[];
  /** Rubrique Examens : examen national ou régional. */
  scope?: ExamScope;
  /** Examen régional : identifiant de la région (souss-massa, casablanca-settat…). */
  region?: string;
}

export type ExamScope = 'national' | 'regional';

export type ExamPart = 'enonce' | 'indications' | 'corrige';

export interface ExamDocument {
  part: ExamPart;
  pdfUrl?: string;
  wordUrl?: string;
  latexUrl?: string;
}

export const EXAM_PART_OPTIONS: Array<{ value: ExamPart; label: string }> = [
  { value: 'enonce', label: 'Énoncé' },
  { value: 'indications', label: 'Indications' },
  { value: 'corrige', label: 'Correction' },
];

export type ExamCategory = 'national' | 'olympiade' | 'concours';

export interface MediaFile extends BaseEntity {
  name: string;
  type: MediaKind;
  url: string;
  storagePath: string;
  size: number;
  contentType: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  seoDescription: string;
  contactEmail: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  /** Lien du compte X (ex-Twitter). */
  twitterUrl: string;
  linkedinUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  logoPath?: string;
}

export interface AdminUser extends BaseEntity {
  uid: string;
  email?: string | null;
  displayName?: string;
  role: UserRole;
  lastLoginAt?: FirestoreDate;
}

export interface AdminAuthorization extends BaseEntity {
  email: string;
  isActive: boolean;
  createdByUid?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Abadi Maths',
  tagline: 'Excellence en mathématiques au Maroc.',
  seoDescription:
    'Plateforme pédagogique gratuite proposant des cours, exercices et ressources de mathématiques du collège au lycée.',
  contactEmail: '',
  youtubeUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
  twitterUrl: '',
  linkedinUrl: '',
  primaryColor: '#18181b',
  secondaryColor: '#ffffff',
  accentColor: '#22c55e',
  logoUrl: '',
  logoPath: '',
};

export const DIFFICULTY_OPTIONS: DifficultyLevel[] = [
  'Débutant',
  'Intermédiaire',
  'Avancé',
  'Expert',
];

export const RESOURCE_TYPE_OPTIONS: Array<{ value: ResourceKind; label: string }> = [
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Vidéo' },
  { value: 'link', label: 'Lien externe' },
  { value: 'exam', label: 'Sujet / examen' },
  { value: 'quiz', label: 'Jeu QCM' },
];

export const EXAM_SESSION_OPTIONS: Array<{ value: ExamSession; label: string }> = [
  { value: 'normale', label: 'Session normale' },
  { value: 'rattrapage', label: 'Session rattrapage' },
  { value: 'blanc', label: 'Examen blanc' },
];
