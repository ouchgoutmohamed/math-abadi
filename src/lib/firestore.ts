import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type {
  Chapter,
  Course,
  Cycle,
  Exam,
  Exercise,
  Filiere,
  Level,
  MediaFile,
  Resource,
  SiteSettings,
} from '../admin/types';
import { DEFAULT_SITE_SETTINGS } from '../admin/types';
import { getMediaKindFromMimeType } from '../admin/lib/utils';
import { db, storage } from './firebase';
import {
  hasSupabaseStorageConfig,
  supabaseStorageRuntimeInfo,
  supabaseStorageService,
} from './supabase';

export { db, storage };
export { supabaseStorageRuntimeInfo };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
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
  sorter?: (a: T, b: T) => number
) {
  try {
    const snapshot = await getDocs(collection(db, collectionName));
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

export const cycleService = {
  async getCycles() {
    return (await listCollection<Cycle>('cycles', sortByNumber<Cycle>('order'))) || [];
  },
  async getCycle(id: string) {
    return getCollectionDocument<Cycle>('cycles', id);
  },
  async saveCycle(id: string | null, data: Omit<Cycle, 'id'>) {
    return saveCollectionDocument('cycles', id, data);
  },
  async deleteCycle(id: string) {
    return deleteCollectionDocument('cycles', id);
  },
};

export const levelService = {
  async getLevels(cycleId?: string) {
    const levels = (await listCollection<Level>('levels', sortByNumber<Level>('order'))) || [];
    return cycleId ? levels.filter((item) => item.cycleId === cycleId) : levels;
  },
  async getLevel(id: string) {
    return getCollectionDocument<Level>('levels', id);
  },
  async saveLevel(id: string | null, data: Omit<Level, 'id'>) {
    return saveCollectionDocument('levels', id, data);
  },
  async deleteLevel(id: string) {
    return deleteCollectionDocument('levels', id);
  },
};

export const curriculumService = {
  async getCycles() {
    return cycleService.getCycles();
  },

  async getLevels(cycleId: string) {
    return levelService.getLevels(cycleId);
  },

  async getChapters(levelId?: string) {
    const chapters = (await listCollection<Chapter>('chapters', sortByNumber<Chapter>('order'))) || [];
    return levelId ? chapters.filter((item) => item.levelId === levelId) : chapters;
  },

  async getChapter(chapterId: string) {
    return getCollectionDocument<Chapter>('chapters', chapterId);
  },

  async getCourses(chapterId: string, includeDrafts = false) {
    const courses = (await listCollection<Course>('courses', sortByString<Course>('title'))) || [];
    return courses.filter(
      (item) => item.chapterId === chapterId && (includeDrafts || item.status === 'published')
    );
  },

  async getCourse(courseId: string) {
    return getCollectionDocument<Course>('courses', courseId);
  },

  async saveChapter(id: string | null, data: Omit<Chapter, 'id'>) {
    return saveCollectionDocument('chapters', id, data);
  },

  async deleteChapter(id: string) {
    return deleteCollectionDocument('chapters', id);
  },
};

export const courseService = {
  async getCourses(filters?: { includeDrafts?: boolean; chapterId?: string; levelId?: string }) {
    const courses = (await listCollection<Course>('courses', sortByString<Course>('title'))) || [];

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
    const resources = (await listCollection<Resource>('resources', sortByTimestampDesc<Resource>('createdAt'))) || [];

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
    return deleteCollectionDocument('resources', id);
  },
};

export const filiereService = {
  async getFilieres() {
    return (await listCollection<Filiere>('filieres', sortByNumber<Filiere>('order'))) || [];
  },

  async getFilieresByLevel(levelId: string) {
    const filieres = (await this.getFilieres()) || [];
    return filieres.filter((item) => item.levelIds.includes(levelId) && item.isActive);
  },

  async getFiliere(id: string) {
    return getCollectionDocument<Filiere>('filieres', id);
  },

  async saveFiliere(id: string | null, data: Omit<Filiere, 'id'> | Partial<Filiere>) {
    return saveCollectionDocument('filieres', id, data);
  },

  async deleteFiliere(id: string) {
    return deleteCollectionDocument('filieres', id);
  },
};

export const exerciseService = {
  async getExercises(filters?: { includeDrafts?: boolean }) {
    const exercises =
      (await listCollection<Exercise>('exercises', sortByTimestampDesc<Exercise>('createdAt'))) || [];
    return exercises.filter((item) => filters?.includeDrafts || item.status === 'published');
  },

  async getExercise(id: string) {
    return getCollectionDocument<Exercise>('exercises', id);
  },

  async saveExercise(id: string | null, data: Omit<Exercise, 'id'>) {
    return saveCollectionDocument('exercises', id, data);
  },

  async deleteExercise(id: string) {
    return deleteCollectionDocument('exercises', id);
  },
};

export const examService = {
  async getExams(filters?: { includeDrafts?: boolean }) {
    const exams = (await listCollection<Exam>('exams', sortByTimestampDesc<Exam>('createdAt'))) || [];
    return exams.filter((item) => filters?.includeDrafts || item.status === 'published');
  },

  async getExam(id: string) {
    return getCollectionDocument<Exam>('exams', id);
  },

  async saveExam(id: string | null, data: Omit<Exam, 'id'>) {
    return saveCollectionDocument('exams', id, data);
  },

  async deleteExam(id: string) {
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
    if (hasSupabaseStorageConfig) {
      try {
        await supabaseStorageService.deleteFile(path);
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }

    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },
};
