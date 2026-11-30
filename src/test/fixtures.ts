import type {
  AdminAuthorization,
  AdminUser,
  Chapter,
  Course,
  Cycle,
  Exam,
  Exercise,
  Filiere,
  Level,
  Resource,
  SiteSettings,
} from '@/src/admin/types';

export function makeCycle(overrides: Partial<Cycle> = {}): Cycle {
  return {
    id: 'college',
    name: 'Collège',
    description: 'Cycle collège',
    order: 1,
    isActive: true,
    ...overrides,
  };
}

export function makeLevel(overrides: Partial<Level> = {}): Level {
  return {
    id: '1apic',
    cycleId: 'college',
    name: '3ème année collège',
    description: 'Niveau collège',
    order: 1,
    isActive: true,
    ...overrides,
  };
}

export function makeChapter(overrides: Partial<Chapter> = {}): Chapter {
  return {
    id: 'chapter-1',
    title: 'Fonctions',
    description: 'Chapitre fonctions',
    cycleId: 'college',
    levelId: '1apic',
    order: 1,
    isActive: true,
    ...overrides,
  };
}

export function makeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: 'course-1',
    title: 'Cours test',
    description: 'Description du cours',
    content: 'Contenu complet',
    cycleId: 'college',
    levelId: '1apic',
    chapterId: 'chapter-1',
    status: 'published',
    difficulty: 'Intermédiaire',
    duration: '45 min',
    objectives: ['Comprendre'],
    tags: ['algèbre'],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

export function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'resource-1',
    title: 'Ressource test',
    description: 'Description ressource',
    type: 'pdf',
    status: 'published',
    courseId: 'course-1',
    fileUrl: 'https://example.com/resource.pdf',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

export function makeExercise(overrides: Partial<Exercise> = {}): Exercise {
  return {
    id: 'exercise-1',
    title: 'Exercice test',
    description: 'Description exercice',
    status: 'published',
    cycleId: 'college',
    levelId: '1apic',
    chapterId: 'chapter-1',
    courseId: 'course-1',
    difficulty: 'Intermédiaire',
    count: 10,
    level: '1ère année collège',
    fileUrl: 'https://example.com/exercise.pdf',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

export function makeExam(overrides: Partial<Exam> = {}): Exam {
  return {
    id: 'exam-1',
    title: 'Examen test',
    description: 'Description examen',
    status: 'published',
    cycleId: 'college',
    levelId: '1apic',
    year: 2025,
    session: 'normale',
    subject: 'Math',
    fileUrl: 'https://example.com/exam.pdf',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

export function makeFiliere(overrides: Partial<Filiere> = {}): Filiere {
  return {
    id: 'sm',
    name: 'Sciences Maths',
    description: 'Filière scientifique',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 1,
    ...overrides,
  };
}

export function makeSiteSettings(overrides: Partial<SiteSettings> = {}): SiteSettings {
  return {
    siteName: 'Abadi Maths',
    tagline: 'Excellence en mathématiques',
    seoDescription: 'SEO',
    contactEmail: 'contact@example.com',
    youtubeUrl: 'https://youtube.com/math',
    instagramUrl: 'https://instagram.com/math',
    facebookUrl: 'https://facebook.com/math',
    tiktokUrl: 'https://tiktok.com/@math',
    twitterUrl: 'https://x.com/math',
    linkedinUrl: 'https://linkedin.com/in/math',
    primaryColor: '#111111',
    secondaryColor: '#ffffff',
    accentColor: '#22c55e',
    logoUrl: 'https://example.com/logo.png',
    logoPath: '',
    ...overrides,
  };
}

export function makeAdminUser(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    id: 'user-1',
    uid: 'user-1',
    email: 'user@example.com',
    displayName: 'Utilisateur Test',
    role: 'user',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    lastLoginAt: '2026-01-03T00:00:00.000Z',
    ...overrides,
  };
}

export function makeAdminAuthorization(overrides: Partial<AdminAuthorization> = {}): AdminAuthorization {
  return {
    id: 'admin@example.com',
    email: 'admin@example.com',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}
