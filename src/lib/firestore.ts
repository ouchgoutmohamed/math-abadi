import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  doc, 
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from './firebase';
export { db, storage };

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
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: 'Auth info not available in this helper',
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Data Services
export const curriculumService = {
  async getCycles() {
    try {
      const q = query(collection(db, 'cycles'), orderBy('order', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'cycles');
    }
  },

  async getLevels(cycleId: string) {
    try {
      const q = query(
        collection(db, 'levels'), 
        where('cycleId', '==', cycleId),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `levels?cycleId=${cycleId}`);
    }
  },

  async getChapters(levelId?: string) {
    try {
      let q;
      if (levelId) {
        q = query(
          collection(db, 'chapters'), 
          where('levelId', '==', levelId),
          orderBy('order', 'asc')
        );
      } else {
        q = query(
          collection(db, 'chapters'), 
          orderBy('title', 'asc')
        );
      }
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, levelId ? `chapters?levelId=${levelId}` : 'chapters');
    }
  },

  async getCourses(chapterId: string) {
    try {
      const q = query(
        collection(db, 'courses'), 
        where('chapterId', '==', chapterId),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `courses?chapterId=${chapterId}`);
    }
  },

  async getCourse(courseId: string) {
    try {
      const docRef = doc(db, 'courses', courseId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `courses/${courseId}`);
    }
  },

  async saveChapter(id: string | null, data: any) {
    try {
      if (id) {
        const docRef = doc(db, 'chapters', id);
        await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
        return id;
      } else {
        const docRef = await addDoc(collection(db, 'chapters'), {
          ...data,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
        return docRef.id;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'chapters');
    }
  },

  async deleteChapter(id: string) {
    try {
      await deleteDoc(doc(db, 'chapters', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `chapters/${id}`);
    }
  }
};

export const resourceService = {
  async getResources(courseId?: string) {
    try {
      let q = query(collection(db, 'resources'), orderBy('createdAt', 'desc'));
      if (courseId) {
        q = query(collection(db, 'resources'), where('courseId', '==', courseId), orderBy('createdAt', 'desc'));
      }
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'resources');
    }
  },

  async saveResource(id: string | null, data: any) {
    try {
      if (id) {
        const docRef = doc(db, 'resources', id);
        await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
        return id;
      } else {
        const docRef = await addDoc(collection(db, 'resources'), {
          ...data,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
        return docRef.id;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'resources');
    }
  },

  async deleteResource(id: string) {
    try {
      await deleteDoc(doc(db, 'resources', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `resources/${id}`);
    }
  }
};

export const filiereService = {
  async getFilieres() {
    try {
      const q = query(collection(db, 'filieres'), orderBy('order', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'filieres');
    }
  },

  async getFilieresByLevel(levelId: string) {
    try {
      const q = query(
        collection(db, 'filieres'),
        where('levelIds', 'array-contains', levelId),
        where('isActive', '==', true),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `filieres?levelId=${levelId}`);
    }
  },

  async getFiliere(id: string) {
    try {
      const docRef = doc(db, 'filieres', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `filieres/${id}`);
    }
  },

  async saveFiliere(id: string | null, data: any) {
    try {
      if (id) {
        const docRef = doc(db, 'filieres', id);
        await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
        return id;
      } else {
        const docRef = await addDoc(collection(db, 'filieres'), {
          ...data,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
        return docRef.id;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'filieres');
    }
  },

  async deleteFiliere(id: string) {
    try {
      await deleteDoc(doc(db, 'filieres', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `filieres/${id}`);
    }
  }
};

export const exerciseService = {
  async getExercises() {
    try {
      const q = query(collection(db, 'exercises'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'exercises');
    }
  },

  async saveExercise(id: string | null, data: any) {
    try {
      if (id) {
        const docRef = doc(db, 'exercises', id);
        await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
        return id;
      } else {
        const docRef = await addDoc(collection(db, 'exercises'), {
          ...data,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
        return docRef.id;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'exercises');
    }
  },

  async deleteExercise(id: string) {
    try {
      await deleteDoc(doc(db, 'exercises', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `exercises/${id}`);
    }
  }
};

export const storageService = {
  async uploadFile(file: File, path: string) {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      return url;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPLOAD, path);
    }
  },

  async deleteFile(path: string) {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
