import type { Timestamp } from 'firebase/firestore';

export type FirestoreDate = Timestamp | Date | string | null | undefined;
export type PublishStatus = 'draft' | 'published';
export type DifficultyLevel = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Expert';
export type ResourceKind = 'pdf' | 'image' | 'video' | 'link' | 'exam';
export type MediaKind = 'image' | 'pdf' | 'video' | 'other';
export type ExamSession = 'normale' | 'rattrapage' | 'blanc';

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
  chapterId: string;
  filiereId?: string;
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
  chapterId?: string;
  courseId?: string;
  fileUrl?: string;
  imageUrl?: string;
  externalUrl?: string;
  filePath?: string;
  size?: string;
}

export interface Exercise extends BaseEntity {
  title: string;
  description: string;
  status: PublishStatus;
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  chapterId?: string;
  difficulty: DifficultyLevel;
  count: number;
  level: string;
  fileUrl?: string;
  correctionUrl?: string;
  filePath?: string;
  correctionPath?: string;
}

export interface Exam extends BaseEntity {
  title: string;
  description: string;
  status: PublishStatus;
  cycleId: string;
  levelId: string;
  filiereId?: string;
  subjectId?: string;
  year: number;
  session: ExamSession;
  subject: string;
  fileUrl?: string;
  correctionUrl?: string;
  filePath?: string;
  correctionPath?: string;
}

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
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  logoPath?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'MathMaroc',
  tagline: 'Excellence en mathématiques au Maroc.',
  seoDescription:
    'Plateforme pédagogique gratuite proposant des cours, exercices et ressources de mathématiques du collège au lycée.',
  contactEmail: '',
  youtubeUrl: '',
  primaryColor: '#18181b',
  secondaryColor: '#ffffff',
  accentColor: '#22c55e',
  logoUrl: '',
  logoPath: '',
};

export const DEFAULT_ADMIN_EMAILS: string[] = [];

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
];

export const MEDIA_TYPE_OPTIONS: Array<{ value: MediaKind; label: string }> = [
  { value: 'image', label: 'Images' },
  { value: 'pdf', label: 'PDF' },
  { value: 'video', label: 'Vidéos' },
  { value: 'other', label: 'Autres' },
];

export const EXAM_SESSION_OPTIONS: Array<{ value: ExamSession; label: string }> = [
  { value: 'normale', label: 'Session normale' },
  { value: 'rattrapage', label: 'Session rattrapage' },
  { value: 'blanc', label: 'Examen blanc' },
];

export const MOROCCO_LEVEL_OPTIONS: Record<string, Array<{ value: string; label: string }>> = {
  college: [
    { value: '1apic', label: '1ère année Collège' },
    { value: '2apic', label: '2ème année Collège' },
    { value: '3apic', label: '3ème année Collège' },
  ],
  lycee: [
    { value: 'tc', label: 'Tronc Commun' },
    { value: '1bac', label: '1ère année Bac' },
    { value: '2bac', label: '2ème année Bac' },
  ],
};
