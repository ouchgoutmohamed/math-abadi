import {
  type QueryConstraint,
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type {
  AdminAuthorization,
  AdminUser,
  Chapter,
  Course,
  Exam,
  Exercise,
  MediaFile,
  Resource,
  Subject,
  SiteSettings,
  UserRole,
} from '../admin/types';
import { DEFAULT_SITE_SETTINGS } from '../admin/types';
import { getMediaKindFromMimeType } from '../admin/lib/utils';
import { db, storage } from './firebase';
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

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };

  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function toEntity<T>(id: string, data: Record<string, unknown>) {
  return { id, ...data } as T;
}

async function listCollection<T extends { id: string }>(
  collectionName: string,
  sorter?: (a: T, b: T) => number,
  constraints: QueryConstraint[] = []
) {
  try {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef);
    const items = snapshot.docs.map((item) => toEntity<T>(item.id, item.data() as Record<string, unknown>));
    return sorter ? items.sort(sorter) : items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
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
  async getCourses(filters?: { includeDrafts?: boolean; chapterId?: string; levelId?: string; filiereId?: string }) {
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
        constraints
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
  async getResources(filters?: { courseId?: string; includeDrafts?: boolean }) {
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
        constraints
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

  async updateUserRole(id: string, role: UserRole) {
    try {
      const payload = {
        uid: id,
        role,
        updatedAt: Timestamp.now(),
      };
      await setDoc(doc(db, 'users', id), payload, { merge: true });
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

  async revokeAdminEmail(email: string) {
    const normalizedEmail = normalizeEmailAddress(email);

    try {
      await deleteDoc(doc(db, 'adminAuthorizations', normalizedEmail));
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
