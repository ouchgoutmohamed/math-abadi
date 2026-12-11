import {
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  Timestamp,
  collection,
  deleteDoc,
  doc,
  documentId,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  where,
  writeBatch,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type {
  AdminAuthorization,
  AdminUser,
  Chapter,
  CompetitionEvent,
  Course,
  Exam,
  Exercise,
  MediaFile,
  OlympiadExercise,
  OlympiadMockTest,
  OlympiadTheme,
  Resource,
  Subject,
  SiteSettings,
  UserRole,
} from '../admin/types';
import { DEFAULT_SITE_SETTINGS } from '../admin/types';
import { getMediaKindFromMimeType } from '../admin/lib/utils';
import { db, storage } from './firebase';
import { clearPublicCache } from './publicCache';
import {
  hasSupabaseStorageConfig,
  supabaseStorageRuntimeInfo,
  supabaseStorageService,
} from './supabase';
import {
  getAcademicCycle,
  getAcademicCycles,
  getAcademicFiliere,
  getAcademicFilieres,
  getAcademicLevel,
  getAcademicLevels,
  matchesFiliere,
} from '../data/academicConfig';
import { OLYMPIAD_LEVELS, sortOlympiadThemes } from '../data/olympiadConfig';

export enum OperationType {
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
  UPLOAD = 'upload',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

// SECURITE (audit M-02) : messages destines a l'utilisateur, sans detail d'infrastructure.
// L'ancienne implementation serialisait le message Firebase brut + le chemin de collection
// jusque dans l'interface, ce qui livrait a un attaquant la cartographie exacte du backend
// (nom du projet, identifiant de base, structure du modele d'autorisation).
const PUBLIC_ERROR_MESSAGES: Record<OperationType, string> = {
  [OperationType.LIST]: 'Impossible de charger ces donnees pour le moment.',
  [OperationType.GET]: 'Impossible de charger cet element pour le moment.',
  [OperationType.WRITE]: "L'enregistrement a echoue. Verifiez vos droits puis reessayez.",
  [OperationType.DELETE]: 'La suppression a echoue. Verifiez vos droits puis reessayez.',
  [OperationType.UPLOAD]: "L'envoi du fichier a echoue.",
};

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };

  // Detail technique complet : console uniquement (diagnostic developpeur).
  console.error('Firestore Error:', errInfo);

  // Message generique cote interface.
  throw new Error(PUBLIC_ERROR_MESSAGES[operationType] || 'Une erreur est survenue.');
}

function toEntity<T>(id: string, data: Record<string, unknown>) {
  return { id, ...data } as T;
}

// SECURITE (audit E-02) : toute lecture de collection est desormais bornee.
// Sans limite, la page d'accueil telechargeait l'integralite des collections `courses`,
// `exercises` et `resources` a chaque visite anonyme. Firestore facturant par document lu,
// une simple boucle de rafraichissement suffisait a epuiser le quota et a faire exploser
// la facture.
//
// Une lecture bornee a N documents ne renvoie pas les N plus recents mais les N premiers
// identifiants : des qu'une collection depasse N, des documents (souvent les derniers ajouts)
// disparaissent des listes. Sans `maxResults`, les listes lisent donc toute la collection,
// page par page, dans la limite de LIST_ALL_PAGE_SIZE x LIST_ALL_MAX_PAGES documents.
// Le tri par identifiant (`documentId`) ne demande aucun index composite, meme combine a des
// filtres d'egalite comme `status == 'published'`.
export const MAX_QUERY_LIMIT = 500;
export const LIST_ALL_PAGE_SIZE = 500;
export const LIST_ALL_MAX_PAGES = 20;

async function listCollection<T extends { id: string }>(
  collectionName: string,
  sorter?: (a: T, b: T) => number,
  constraints: QueryConstraint[] = [],
  maxResults?: number
) {
  try {
    const collectionRef = collection(db, collectionName);
    const items: T[] = [];
    const addDocs = (docs: QueryDocumentSnapshot<DocumentData>[]) =>
      docs.forEach((item) => items.push(toEntity<T>(item.id, item.data() as Record<string, unknown>)));

    if (maxResults !== undefined) {
      // Lecture volontairement partielle (ex. quelques cours mis en avant) : une seule page.
      const effectiveLimit = Math.min(Math.max(1, maxResults), MAX_QUERY_LIMIT);
      const snapshot = await getDocs(query(collectionRef, ...constraints, limit(effectiveLimit)));
      addDocs(snapshot.docs);
    } else {
      let cursor: QueryDocumentSnapshot<DocumentData> | null = null;

      for (let page = 0; page < LIST_ALL_MAX_PAGES; page += 1) {
        const pageConstraints: QueryConstraint[] = [...constraints, orderBy(documentId())];
        if (cursor) {
          pageConstraints.push(startAfter(cursor));
        }

        const snapshot = await getDocs(query(collectionRef, ...pageConstraints, limit(LIST_ALL_PAGE_SIZE)));
        addDocs(snapshot.docs);

        if (snapshot.docs.length < LIST_ALL_PAGE_SIZE) {
          break;
        }
        cursor = snapshot.docs[snapshot.docs.length - 1];
      }
    }

    return sorter ? items.sort(sorter) : items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

/**
 * Compte les documents publies sans les telecharger (audit E-02).
 * `getCountFromServer` est facture 1 lecture par requete au lieu de N.
 *
 * Remarque : les requetes d'agregation sont evaluees par les regles de securite sans acces
 * au contenu des documents. Si les regles en vigueur filtrent par `resource.data.status`,
 * l'agregation peut etre refusee : l'appelant doit donc prevoir un repli (voir Home.tsx).
 */
export async function getPublishedCount(collectionName: string) {
  const snapshot = await getCountFromServer(
    query(collection(db, collectionName), where('status', '==', 'published'))
  );
  return snapshot.data().count;
}

async function getCollectionDocument<T extends { id: string }>(collectionName: string, id: string) {
  try {
    const snapshot = await getDoc(doc(db, collectionName, id));
    if (!snapshot.exists()) {
      return null;
    }

    return toEntity<T>(snapshot.id, snapshot.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${collectionName}/${id}`);
  }
}

async function saveCollectionDocument<T extends Record<string, unknown>>(
  collectionName: string,
  id: string | null,
  data: T
) {
  // Toute modification de l'admin rend les pages publiques en mémoire obsolètes.
  clearPublicCache();
  try {
    if (id) {
      await setDoc(
        doc(db, collectionName, id),
        {
          ...data,
          id,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
      return id;
    }

    const newRef = doc(collection(db, collectionName));
    await setDoc(newRef, {
      ...data,
      id: newRef.id,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return newRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, collectionName);
  }
}

async function deleteCollectionDocument(collectionName: string, id: string) {
  clearPublicCache();
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

function decodeFirebaseStoragePath(url: string) {
  try {
    const parsedUrl = new URL(url);
    const markerIndex = parsedUrl.pathname.indexOf('/o/');

    if (markerIndex === -1) {
      return null;
    }

    return decodeURIComponent(parsedUrl.pathname.slice(markerIndex + 3));
  } catch {
    return null;
  }
}

function decodeSupabaseStoragePath(url: string) {
  if (!supabaseStorageRuntimeInfo.url || !supabaseStorageRuntimeInfo.bucket) {
    return null;
  }

  try {
    const parsedUrl = new URL(url);
    const prefix = `/storage/v1/object/public/${supabaseStorageRuntimeInfo.bucket}/`;

    if (!parsedUrl.pathname.startsWith(prefix)) {
      return null;
    }

    return decodeURIComponent(parsedUrl.pathname.slice(prefix.length));
  } catch {
    return null;
  }
}

function resolveStoragePath(...candidates: Array<string | null | undefined>) {
  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    if (!candidate.startsWith('http://') && !candidate.startsWith('https://')) {
      return candidate;
    }

    const supabasePath = decodeSupabaseStoragePath(candidate);
    if (supabasePath) {
      return supabasePath;
    }

    const firebasePath = decodeFirebaseStoragePath(candidate);
    if (firebasePath) {
      return firebasePath;
    }
  }

  return null;
}

function isIgnorableStorageDeleteError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  return (
    message.includes('storage/object-not-found') ||
    message.includes('No such object') ||
    message.includes('Object not found') ||
    message.includes('HTTP 404')
  );
}

async function deleteStorageAssetIfPresent(path: string | null | undefined) {
  if (!path) {
    return;
  }

  try {
    await storageService.deleteFile(path);
  } catch (error) {
    console.warn(`Storage cleanup skipped for "${path}"`, error);
  }
}

function assertNoLinkedDocuments<T extends { id: string }>(
  items: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
) {
  if (items.some(predicate)) {
    throw new Error(errorMessage);
  }
}

function sortByString<T>(key: keyof T) {
  return (left: T, right: T) =>
    String(left[key] || '').localeCompare(String(right[key] || ''), 'fr', { sensitivity: 'base' });
}

function sortByNumber<T>(key: keyof T) {
  return (left: T, right: T) => Number(left[key] || 0) - Number(right[key] || 0);
}

function sortByTimestampDesc<T>(key: keyof T) {
  return (left: T, right: T) => {
    const leftValue = left[key];
    const rightValue = right[key];

    const toMillis = (value: unknown) => {
      if (!value) {
        return 0;
      }

      if (typeof value === 'string') {
        return new Date(value).getTime() || 0;
      }

      if (value instanceof Date) {
        return value.getTime();
      }

      if (typeof value === 'object' && value && 'toMillis' in value && typeof value.toMillis === 'function') {
        return value.toMillis();
      }

      return 0;
    };

    return toMillis(rightValue) - toMillis(leftValue);
  };
}

function sortUsers(left: AdminUser, right: AdminUser) {
  if (left.role !== right.role) {
    return left.role === 'admin' ? -1 : 1;
  }

  return String(left.displayName || left.email || left.uid || '')
    .localeCompare(String(right.displayName || right.email || right.uid || ''), 'fr', {
      sensitivity: 'base',
    });
}

function sortAdminAuthorizations(left: AdminAuthorization, right: AdminAuthorization) {
  return String(left.email || '').localeCompare(String(right.email || ''), 'fr', {
    sensitivity: 'base',
  });
}

function normalizeEmailAddress(value: string) {
  return value.trim().toLowerCase();
}

export const cycleService = {
  async getCycles() {
    return getAcademicCycles();
  },
  async getCycle(id: string) {
    return getAcademicCycle(id);
  },
  async saveCycle() {
    throw new Error('Les cycles sont fixes dans le code et ne peuvent plus être modifiés depuis l’admin.');
  },
  async deleteCycle() {
    throw new Error('Les cycles sont fixes dans le code et ne peuvent plus être supprimés depuis l’admin.');
  },
};

export const levelService = {
  async getLevels(cycleId?: string) {
    return getAcademicLevels(cycleId);
  },
  async getLevel(id: string) {
    return getAcademicLevel(id);
  },
  async saveLevel() {
    throw new Error('Les niveaux sont fixes dans le code et ne peuvent plus être modifiés depuis l’admin.');
  },
  async deleteLevel() {
    throw new Error('Les niveaux sont fixes dans le code et ne peuvent plus être supprimés depuis l’admin.');
  },
};

export const curriculumService = {
  async getCycles() {
    return cycleService.getCycles();
  },

  async getLevels(cycleId: string) {
    return levelService.getLevels(cycleId);
  },

  async getChapters(options?: string | { levelId?: string; includeInactive?: boolean }) {
    const levelId = typeof options === 'string' ? options : options?.levelId;
    const includeInactive = typeof options === 'string' ? false : Boolean(options?.includeInactive);
    const constraints: QueryConstraint[] = [];

    if (!includeInactive) {
      constraints.push(where('isActive', '==', true));
    }

    if (levelId) {
      constraints.push(where('levelId', '==', levelId));
    }

    const chapters =
      (await listCollection<Chapter>(
        'chapters',
        sortByNumber<Chapter>('order'),
        constraints
      )) || [];
    return chapters;
  },

  async getChapter(chapterId: string) {
    return getCollectionDocument<Chapter>('chapters', chapterId);
  },

  async getCourses(chapterId: string, includeDrafts = false) {
    const courses = await courseService.getCourses({ chapterId, includeDrafts });
    return courses || [];
  },

  async getCourse(courseId: string) {
    return getCollectionDocument<Course>('courses', courseId);
  },

  async saveChapter(id: string | null, data: Omit<Chapter, 'id'>) {
    return saveCollectionDocument('chapters', id, data);
  },

  async deleteChapter(id: string) {
    const courses = await courseService.getCourses({ chapterId: id, includeDrafts: true });

    assertNoLinkedDocuments(
      courses,
      () => true,
      'Impossible de supprimer ce chapitre tant que des cours lui sont rattachés.'
    );

    return deleteCollectionDocument('chapters', id);
  },
};

export const courseService = {
  async getCourses(filters?: {
    includeDrafts?: boolean;
    chapterId?: string;
    levelId?: string;
    filiereId?: string;
    maxResults?: number;
  }) {
    const constraints: QueryConstraint[] = [];

    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }

    if (filters?.chapterId) {
      constraints.push(where('chapterId', '==', filters.chapterId));
    }

    if (filters?.levelId) {
      constraints.push(where('levelId', '==', filters.levelId));
    }

    const courses =
      (await listCollection<Course>(
        'courses',
        sortByString<Course>('title'),
        constraints,
        filters?.maxResults
      )) || [];

    return courses.filter((course) => {
      if (!filters?.includeDrafts && course.status !== 'published') {
        return false;
      }

      if (filters?.chapterId && course.chapterId !== filters.chapterId) {
        return false;
      }

      if (filters?.levelId && course.levelId !== filters.levelId) {
        return false;
      }

      if (filters?.filiereId && !matchesFiliere(course, filters.filiereId)) {
        return false;
      }

      return true;
    });
  },
  async getCourse(id: string) {
    return getCollectionDocument<Course>('courses', id);
  },
  async saveCourse(id: string | null, data: Omit<Course, 'id'>) {
    return saveCollectionDocument('courses', id, data);
  },
  async deleteCourse(id: string) {
    const course = await getCollectionDocument<Course>('courses', id);

    if (!course) {
      return;
    }

    const [resources, exercises] = await Promise.all([
      resourceService.getResources({ courseId: id, includeDrafts: true }),
      exerciseService.getExercises({ courseId: id, includeDrafts: true }),
    ]);
    assertNoLinkedDocuments(
      resources || [],
      () => true,
      'Impossible de supprimer ce cours tant que des ressources lui sont rattachées.'
    );
    assertNoLinkedDocuments(
      exercises || [],
      () => true,
      'Impossible de supprimer ce cours tant que des devoirs lui sont rattachés.'
    );

    const pdfPath = resolveStoragePath(course.pdfPath, course.pdfUrl);
    const coverImagePath = resolveStoragePath(course.coverImagePath, course.coverImageUrl);

    await Promise.all([
      deleteStorageAssetIfPresent(pdfPath),
      deleteStorageAssetIfPresent(coverImagePath),
    ]);

    return deleteCollectionDocument('courses', id);
  },
};

export const resourceService = {
  async getResources(filters?: { courseId?: string; includeDrafts?: boolean; maxResults?: number }) {
    const constraints: QueryConstraint[] = [];

    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }

    if (filters?.courseId) {
      constraints.push(where('courseId', '==', filters.courseId));
    }

    const resources =
      (await listCollection<Resource>(
        'resources',
        sortByTimestampDesc<Resource>('createdAt'),
        constraints,
        filters?.maxResults
      )) || [];

    return resources.filter((item) => {
      if (!filters?.includeDrafts && item.status !== 'published') {
        return false;
      }

      if (filters?.courseId && item.courseId !== filters.courseId) {
        return false;
      }

      return true;
    });
  },

  async getResource(id: string) {
    return getCollectionDocument<Resource>('resources', id);
  },

  async saveResource(id: string | null, data: Omit<Resource, 'id'>) {
    return saveCollectionDocument('resources', id, data);
  },

  async deleteResource(id: string) {
    const resource = await getCollectionDocument<Resource>('resources', id);

    if (!resource) {
      return;
    }

    const filePath = resolveStoragePath(resource.filePath, resource.fileUrl, resource.imageUrl);
    await deleteStorageAssetIfPresent(filePath);

    return deleteCollectionDocument('resources', id);
  },
};

export const filiereService = {
  async getFilieres() {
    return getAcademicFilieres();
  },

  async getFilieresByLevel(levelId: string) {
    return getAcademicFilieres(levelId).filter((item) => item.isActive);
  },

  async getFiliere(id: string) {
    return getAcademicFiliere(id);
  },

  async saveFiliere() {
    throw new Error('Les filières sont fixes dans le code et ne peuvent plus être modifiées depuis l’admin.');
  },

  async deleteFiliere() {
    throw new Error('Les filières sont fixes dans le code et ne peuvent plus être supprimées depuis l’admin.');
  },
};

export const subjectService = {
  async getSubjects() {
    return (await listCollection<Subject>('subjects', sortByNumber<Subject>('order'))) || [];
  },

  async getSubject(id: string) {
    return getCollectionDocument<Subject>('subjects', id);
  },

  async saveSubject(id: string | null, data: Omit<Subject, 'id'>) {
    return saveCollectionDocument('subjects', id, data);
  },

  async deleteSubject(id: string) {
    return deleteCollectionDocument('subjects', id);
  },
};

export const exerciseService = {
  async getExercises(filters?: { includeDrafts?: boolean; courseId?: string }) {
    const constraints: QueryConstraint[] = [];

    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }

    if (filters?.courseId) {
      constraints.push(where('courseId', '==', filters.courseId));
    }

    const exercises =
      (await listCollection<Exercise>(
        'exercises',
        sortByTimestampDesc<Exercise>('createdAt'),
        constraints
      )) || [];
    return exercises.filter((item) => {
      if (!filters?.includeDrafts && item.status !== 'published') {
        return false;
      }

      if (filters?.courseId && item.courseId !== filters.courseId) {
        return false;
      }

      return true;
    });
  },

  async getExercise(id: string) {
    return getCollectionDocument<Exercise>('exercises', id);
  },

  async saveExercise(id: string | null, data: Omit<Exercise, 'id'>) {
    return saveCollectionDocument('exercises', id, data);
  },

  async deleteExercise(id: string) {
    const exercise = await getCollectionDocument<Exercise>('exercises', id);

    if (!exercise) {
      return;
    }

    await Promise.all([
      deleteStorageAssetIfPresent(resolveStoragePath(exercise.filePath, exercise.fileUrl)),
      deleteStorageAssetIfPresent(resolveStoragePath(exercise.correctionPath, exercise.correctionUrl)),
    ]);

    return deleteCollectionDocument('exercises', id);
  },
};

export const examService = {
  async getExams(filters?: { includeDrafts?: boolean; levelId?: string; filiereId?: string }) {
    const constraints: QueryConstraint[] = [];

    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }

    if (filters?.levelId) {
      constraints.push(where('levelId', '==', filters.levelId));
    }

    const exams =
      (await listCollection<Exam>(
        'exams',
        sortByTimestampDesc<Exam>('createdAt'),
        constraints
      )) || [];
    return exams.filter((item) => {
      if (!filters?.includeDrafts && item.status !== 'published') {
        return false;
      }

      if (filters?.filiereId && !matchesFiliere(item, filters.filiereId)) {
        return false;
      }

      return true;
    });
  },

  async getExam(id: string) {
    return getCollectionDocument<Exam>('exams', id);
  },

  async saveExam(id: string | null, data: Omit<Exam, 'id'>) {
    return saveCollectionDocument('exams', id, data);
  },

  async deleteExam(id: string) {
    const exam = await getCollectionDocument<Exam>('exams', id);

    if (!exam) {
      return;
    }

    await Promise.all([
      deleteStorageAssetIfPresent(resolveStoragePath(exam.filePath, exam.fileUrl)),
      deleteStorageAssetIfPresent(resolveStoragePath(exam.correctionPath, exam.correctionUrl)),
    ]);

    return deleteCollectionDocument('exams', id);
  },
};

// ---------- Olympiades : thèmes et exercices en 3 couches ----------

export const OLYMPIAD_THEMES_COLLECTION = 'olympiadThemes';
export const OLYMPIAD_EXERCISES_COLLECTION = 'olympiadExercises';
export const OLYMPIAD_MOCK_TESTS_COLLECTION = 'olympiadMockTests';
export const COMPETITION_EVENTS_COLLECTION = 'competitionEvents';

export const olympiadService = {
  async getThemes(filters?: { includeDrafts?: boolean; levelId?: string }) {
    const constraints: QueryConstraint[] = [];
    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }
    if (filters?.levelId) {
      constraints.push(where('levelId', '==', filters.levelId));
    }

    const themes = (await listCollection<OlympiadTheme>(OLYMPIAD_THEMES_COLLECTION, undefined, constraints)) || [];
    return sortOlympiadThemes(
      themes.filter(
        (theme) =>
          (filters?.includeDrafts || theme.status === 'published') && (!filters?.levelId || theme.levelId === filters.levelId)
      )
    );
  },

  async getTheme(id: string) {
    return getCollectionDocument<OlympiadTheme>(OLYMPIAD_THEMES_COLLECTION, id);
  },

  async saveTheme(id: string | null, data: Omit<OlympiadTheme, 'id'>) {
    return saveCollectionDocument(OLYMPIAD_THEMES_COLLECTION, id, data);
  },

  async deleteTheme(id: string) {
    const [exercises, resources] = await Promise.all([
      olympiadService.getExercises({ themeId: id, includeDrafts: true }),
      resourceService.getResources({ courseId: id, includeDrafts: true }),
    ]);
    assertNoLinkedDocuments(exercises, () => true, 'Impossible de supprimer ce thème tant que des exercices lui sont rattachés.');
    assertNoLinkedDocuments(resources, () => true, 'Impossible de supprimer ce thème tant que des documents lui sont rattachés.');
    return deleteCollectionDocument(OLYMPIAD_THEMES_COLLECTION, id);
  },

  async getExercises(filters?: { includeDrafts?: boolean; themeId?: string }) {
    const constraints: QueryConstraint[] = [];
    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }
    if (filters?.themeId) {
      constraints.push(where('themeId', '==', filters.themeId));
    }

    const exercises =
      (await listCollection<OlympiadExercise>(OLYMPIAD_EXERCISES_COLLECTION, sortByNumber<OlympiadExercise>('order'), constraints)) || [];
    return exercises.filter(
      (exercise) =>
        (filters?.includeDrafts || exercise.status === 'published') && (!filters?.themeId || exercise.themeId === filters.themeId)
    );
  },

  async getExercise(id: string) {
    return getCollectionDocument<OlympiadExercise>(OLYMPIAD_EXERCISES_COLLECTION, id);
  },

  async saveExercise(id: string | null, data: Omit<OlympiadExercise, 'id'>) {
    return saveCollectionDocument(OLYMPIAD_EXERCISES_COLLECTION, id, data);
  },

  async deleteExercise(id: string) {
    return deleteCollectionDocument(OLYMPIAD_EXERCISES_COLLECTION, id);
  },

  async getMockTests(filters?: { includeDrafts?: boolean }) {
    const constraints: QueryConstraint[] = [];
    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }
    const tests = (await listCollection<OlympiadMockTest>(OLYMPIAD_MOCK_TESTS_COLLECTION, undefined, constraints)) || [];
    const levelOrder = (levelId: string) => OLYMPIAD_LEVELS.findIndex((level) => level.id === levelId);
    return tests
      .filter((test) => filters?.includeDrafts || test.status === 'published')
      .sort((left, right) => levelOrder(left.levelId) - levelOrder(right.levelId) || (left.number || 0) - (right.number || 0));
  },

  async getMockTest(id: string) {
    return getCollectionDocument<OlympiadMockTest>(OLYMPIAD_MOCK_TESTS_COLLECTION, id);
  },

  async saveMockTest(id: string | null, data: Omit<OlympiadMockTest, 'id'>) {
    return saveCollectionDocument(OLYMPIAD_MOCK_TESTS_COLLECTION, id, data);
  },

  async deleteMockTest(id: string) {
    return deleteCollectionDocument(OLYMPIAD_MOCK_TESTS_COLLECTION, id);
  },

  async getEvents(filters?: { includeDrafts?: boolean }) {
    const constraints: QueryConstraint[] = [];
    if (!filters?.includeDrafts) {
      constraints.push(where('status', '==', 'published'));
    }
    const events = (await listCollection<CompetitionEvent>(COMPETITION_EVENTS_COLLECTION, undefined, constraints)) || [];
    return events
      .filter((event) => filters?.includeDrafts || event.status === 'published')
      .sort((left, right) => (left.examDate || '').localeCompare(right.examDate || ''));
  },

  async getEvent(id: string) {
    return getCollectionDocument<CompetitionEvent>(COMPETITION_EVENTS_COLLECTION, id);
  },

  async saveEvent(id: string | null, data: Omit<CompetitionEvent, 'id'>) {
    return saveCollectionDocument(COMPETITION_EVENTS_COLLECTION, id, data);
  },

  async deleteEvent(id: string) {
    return deleteCollectionDocument(COMPETITION_EVENTS_COLLECTION, id);
  },
};

export const mediaService = {
  async getMediaFiles() {
    return (await listCollection<MediaFile>('media', sortByTimestampDesc<MediaFile>('createdAt'))) || [];
  },
  async saveMediaFile(id: string | null, data: Omit<MediaFile, 'id'>) {
    return saveCollectionDocument('media', id, data);
  },
  async deleteMediaFile(id: string) {
    return deleteCollectionDocument('media', id);
  },
};

export const settingsService = {
  async getSiteSettings() {
    try {
      const snapshot = await getDoc(doc(db, 'settings', 'site'));
      if (!snapshot.exists()) {
        return DEFAULT_SITE_SETTINGS;
      }

      return { ...DEFAULT_SITE_SETTINGS, ...(snapshot.data() as Partial<SiteSettings>) };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'settings/site');
    }
  },
  async saveSiteSettings(data: SiteSettings) {
    try {
      await setDoc(
        doc(db, 'settings', 'site'),
        {
          ...data,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    }
  },
};

export const userService = {
  async getUsers() {
    return (await listCollection<AdminUser>('users', sortUsers)) || [];
  },

  async getAdminAuthorizations() {
    return (await listCollection<AdminAuthorization>('adminAuthorizations', sortAdminAuthorizations)) || [];
  },

  /**
   * SECURITE (audit C-01) : la rétrogradation doit toucher LES DEUX cotes.
   *
   * Avant ce correctif, "Retirer admin" n'ecrivait que `users/{uid}.role = 'user'` en
   * laissant `adminAuthorizations/{email}` actif. A sa reconnexion suivante, l'utilisateur
   * etait automatiquement re-promu administrateur : la revocation etait purement visuelle.
   *
   * `adminAuthorizations` etant la seule source de verite, c'est ce document qui doit etre
   * cree ou supprime ; `users/{uid}.role` n'est mis a jour que pour l'affichage.
   */
  async updateUserRole(id: string, role: UserRole, email?: string | null) {
    const normalizedEmail = email ? normalizeEmailAddress(email) : '';

    try {
      // 1) Source de verite : autorisation par email.
      if (normalizedEmail) {
        if (role === 'admin') {
          await setDoc(
            doc(db, 'adminAuthorizations', normalizedEmail),
            {
              email: normalizedEmail,
              isActive: true,
              updatedAt: Timestamp.now(),
            },
            { merge: true }
          );
        } else {
          await deleteDoc(doc(db, 'adminAuthorizations', normalizedEmail));
        }
      }

      // 2) Miroir d'affichage.
      await setDoc(
        doc(db, 'users', id),
        {
          uid: id,
          role,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${id}`);
    }
  },

  async authorizeAdminEmail(email: string, createdByUid?: string) {
    const normalizedEmail = normalizeEmailAddress(email);

    try {
      const payload = {
        email: normalizedEmail,
        isActive: true,
        ...(createdByUid ? { createdByUid } : {}),
        updatedAt: Timestamp.now(),
      };
      await setDoc(doc(db, 'adminAuthorizations', normalizedEmail), payload, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `adminAuthorizations/${normalizedEmail}`);
    }
  },

  /**
   * SECURITE (audit C-01) : la revocation de l'autorisation email retire immediatement
   * l'acces (source de verite unique). Le parametre `uid` permet en plus de remettre le
   * miroir d'affichage a jour, afin d'eviter un badge "Administrateur" fantome dans
   * /admin/users pour un compte qui n'a plus aucun droit.
   */
  async revokeAdminEmail(email: string, uid?: string | null) {
    const normalizedEmail = normalizeEmailAddress(email);

    try {
      await deleteDoc(doc(db, 'adminAuthorizations', normalizedEmail));

      if (uid) {
        await setDoc(
          doc(db, 'users', uid),
          {
            uid,
            role: 'user',
            updatedAt: Timestamp.now(),
          },
          { merge: true }
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `adminAuthorizations/${normalizedEmail}`);
    }
  },
};

export const storageService = {
  async uploadFile(file: File, path: string) {
    if (hasSupabaseStorageConfig) {
      try {
        const upload = await supabaseStorageService.uploadFile(file, path);
        return upload.url;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPLOAD, path);
      }
    }

    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      return url;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPLOAD, path);
    }
  },

  async uploadMediaFile(file: File, folder = 'media') {
    if (hasSupabaseStorageConfig) {
      try {
        const storagePath = `${folder}/${Date.now()}_${file.name}`;
        const upload = await supabaseStorageService.uploadFile(file, storagePath);

        return {
          name: upload.name,
          url: upload.url,
          storagePath: upload.storagePath,
          size: upload.size,
          contentType: upload.contentType,
          type: getMediaKindFromMimeType(upload.contentType),
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPLOAD, folder);
      }
    }

    try {
      const storagePath = `${folder}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      return {
        name: file.name,
        url,
        storagePath,
        size: file.size,
        contentType: file.type || 'application/octet-stream',
        type: getMediaKindFromMimeType(file.type || ''),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPLOAD, folder);
    }
  },

  async deleteFile(path: string) {
    let lastError: unknown = null;
    let deleted = false;

    if (hasSupabaseStorageConfig) {
      try {
        await supabaseStorageService.deleteFile(path);
        deleted = true;
      } catch (error) {
        if (!isIgnorableStorageDeleteError(error)) {
          lastError = error;
        }
      }
    }

    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      deleted = true;
    } catch (error) {
      if (!isIgnorableStorageDeleteError(error) && !lastError) {
        lastError = error;
      }
    }

    if (!deleted && lastError) {
      handleFirestoreError(lastError, OperationType.DELETE, path);
    }
  },
};

// ---------- Statistiques (compteurs anonymes) ----------
//
// Chaque compteur est un document { period, kind, courseId, ..., count }. Les visiteurs ne peuvent
// qu'ajouter +1 (voir firestore.rules) ; seul l'administrateur peut les lire. Aucune donnée
// personnelle : ni nom, ni adresse IP, ni identifiant de visiteur.
// Deux compteurs par événement : celui du jour (« 2026-11-30 ») et celui « depuis le début » (« all »).

export const STATS_COLLECTION = 'statCounters';

export type StatKind = 'visit' | 'preview' | 'download' | 'quiz';
export type StatFormat = 'pdf' | 'word' | 'latex';
/** Seuls le PDF et le Word s'ouvrent en aperçu. */
export type StatPreviewFormat = Exclude<StatFormat, 'latex'>;

export interface StatCounter {
  id: string;
  /** « all » ou un jour « AAAA-MM-JJ ». */
  period: string;
  kind: StatKind;
  courseId: string;
  resourceId?: string;
  format?: StatFormat;
  score?: number;
  total?: number;
  count: number;
}

export type StatCounterInput =
  | { kind: 'visit'; courseId: string }
  | { kind: 'preview'; courseId: string; resourceId: string; format: StatPreviewFormat }
  | { kind: 'download'; courseId: string; resourceId: string; format: StatFormat }
  | { kind: 'quiz'; courseId: string; resourceId: string; score: number; total: number };

/** L'identifiant est entièrement déterminé par le contenu du compteur (vérifié par les règles). */
export function buildStatCounterId(period: string, input: StatCounterInput) {
  const base = `${period}__${input.kind}__${input.courseId}`;
  if (input.kind === 'download' || input.kind === 'preview') {
    return `${base}__${input.resourceId}__${input.format}`;
  }
  if (input.kind === 'quiz') {
    return `${base}__${input.resourceId}__${input.score}-${input.total}`;
  }
  return base;
}

const STATS_PAGE_SIZE = 500;
const STATS_MAX_PAGES = 20;

export const statsService = {
  /** +1 sur le compteur du jour et sur le compteur « depuis le début ». */
  async incrementCounters(input: StatCounterInput, day: string) {
    const batch = writeBatch(db);
    for (const period of [day, 'all']) {
      batch.set(
        doc(db, STATS_COLLECTION, buildStatCounterId(period, input)),
        { period, ...input, count: increment(1) },
        { merge: true }
      );
    }
    await batch.commit();
  },

  /** Compteurs d'une période (jours « AAAA-MM-JJ » inclus) ou « depuis le début ». Réservé à l'admin. */
  async getCounters(range: { from: string; to: string } | 'all') {
    const counters: StatCounter[] = [];
    let cursor: QueryDocumentSnapshot<DocumentData> | null = null;

    for (let page = 0; page < STATS_MAX_PAGES; page += 1) {
      const constraints: QueryConstraint[] =
        range === 'all'
          ? [where('period', '==', 'all'), orderBy(documentId())]
          : [where('period', '>=', range.from), where('period', '<=', range.to), orderBy('period')];
      if (cursor) {
        constraints.push(startAfter(cursor));
      }

      const snapshot = await getDocs(query(collection(db, STATS_COLLECTION), ...constraints, limit(STATS_PAGE_SIZE)));
      snapshot.docs.forEach((item) => counters.push(toEntity<StatCounter>(item.id, item.data() as Record<string, unknown>)));

      if (snapshot.docs.length < STATS_PAGE_SIZE) {
        break;
      }
      cursor = snapshot.docs[snapshot.docs.length - 1];
    }

    return counters;
  },
};
