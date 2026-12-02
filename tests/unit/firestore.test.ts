import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  makeChapter,
  makeCourse,
  makeExercise,
  makeResource,
  makeSiteSettings,
} from '@/src/test/fixtures';

type DocRecord = Record<string, Record<string, Record<string, any>>>;
type WhereConstraint = {
  type: 'where';
  field: string;
  operator: '==';
  value: unknown;
};

const store: DocRecord = {};
let generatedId = 0;

const deleteDocMock = vi.fn(async (ref: { collectionName: string; id: string }) => {
  delete store[ref.collectionName]?.[ref.id];
});

type PagingConstraint =
  | { type: 'orderBy'; field: unknown }
  | { type: 'startAfter'; cursor: { id: string } }
  | { type: 'limit'; value: number };

const getDocsMock = vi.fn(
  async (ref: { name: string; constraints?: Array<WhereConstraint | PagingConstraint> }) => {
    const constraints = ref.constraints || [];
    let entries = Object.entries(store[ref.name] || {}).filter(([, data]) =>
      constraints.every((constraint) => {
        if (constraint.type === 'where' && constraint.operator === '==') {
          return data[constraint.field] === constraint.value;
        }

        return true;
      })
    );

    if (constraints.some((constraint) => constraint.type === 'orderBy')) {
      entries = entries.sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    }

    const cursor = constraints.find((constraint) => constraint.type === 'startAfter') as
      | { cursor: { id: string } }
      | undefined;
    if (cursor) {
      entries = entries.filter(([id]) => id > cursor.cursor.id);
    }

    const limitConstraint = constraints.find((constraint) => constraint.type === 'limit') as
      | { value: number }
      | undefined;
    if (limitConstraint) {
      entries = entries.slice(0, limitConstraint.value);
    }

    return {
      docs: entries.map(([id, data]) => ({
        id,
        data: () => data,
      })),
    };
  }
);

const getDocMock = vi.fn(async (ref: { collectionName: string; id: string }) => {
  const data = store[ref.collectionName]?.[ref.id];
  return {
    id: ref.id,
    exists: () => Boolean(data),
    data: () => data,
  };
});

const setDocMock = vi.fn(
  async (
    ref: { collectionName: string; id: string },
    data: Record<string, unknown>,
    options?: { merge?: boolean }
  ) => {
    const current = store[ref.collectionName]?.[ref.id] || {};
    store[ref.collectionName] ||= {};
    store[ref.collectionName][ref.id] = options?.merge ? { ...current, ...data } : data;
  }
);

const deleteObjectMock = vi.fn(async () => undefined);
const uploadBytesMock = vi.fn(async () => ({ ref: { fullPath: 'uploaded/test.pdf' } }));
const getDownloadURLMock = vi.fn(async () => 'https://example.com/uploaded/test.pdf');
const getCountFromServerMock = vi.fn(async () => ({ data: () => ({ count: 0 }) }));

vi.mock('firebase/firestore', () => {
  return {
    Timestamp: {
      now: () => ({
        toMillis: () => 1710000000000,
        toDate: () => new Date('2026-01-01T00:00:00.000Z'),
      }),
    },
    collection: (_db: unknown, name: string) => ({ __collection: true, name }),
    query: (
      collectionRef: { __collection?: boolean; name: string },
      ...constraints: WhereConstraint[]
    ) => ({
      __query: true,
      name: collectionRef.name,
      constraints,
    }),
    where: (field: string, operator: '==', value: unknown) => ({
      type: 'where',
      field,
      operator,
      value,
    }),
    // Securite (audit E-02) : toute lecture de collection est desormais bornee.
    limit: (value: number) => ({ type: 'limit', value }),
    orderBy: (field: unknown) => ({ type: 'orderBy', field }),
    documentId: () => '__name__',
    startAfter: (cursor: unknown) => ({ type: 'startAfter', cursor }),
    getCountFromServer: getCountFromServerMock,
    doc: (arg1: unknown, arg2?: string, arg3?: string) => {
      if (typeof arg2 === 'string' && typeof arg3 === 'string') {
        return { collectionName: arg2, id: arg3 };
      }

      const collectionRef = arg1 as { __collection?: boolean; name?: string };
      generatedId += 1;
      return { collectionName: collectionRef.name || 'unknown', id: `generated-${generatedId}` };
    },
    getDocs: getDocsMock,
    getDoc: getDocMock,
    setDoc: setDocMock,
    deleteDoc: deleteDocMock,
  };
});

vi.mock('firebase/storage', () => ({
  ref: (_storage: unknown, path: string) => ({ fullPath: path }),
  deleteObject: deleteObjectMock,
  uploadBytes: uploadBytesMock,
  getDownloadURL: getDownloadURLMock,
}));

vi.mock('@/src/lib/firebase', () => ({
  db: {},
  defaultDb: {},
  firebaseRuntimeInfo: {
    firestoreDatabaseId: 'ai-studio-db',
  },
  storage: {},
}));

vi.mock('@/src/lib/supabase', () => ({
  hasSupabaseStorageConfig: false,
  supabaseStorageRuntimeInfo: {
    url: '',
    bucket: '',
  },
  supabaseStorageService: {
    uploadFile: vi.fn(),
    deleteFile: vi.fn(),
  },
}));

describe('firestore services', () => {
  beforeEach(() => {
    generatedId = 0;
    deleteDocMock.mockClear();
    getDocsMock.mockClear();
    getDocMock.mockClear();
    setDocMock.mockClear();
    deleteObjectMock.mockClear();
    uploadBytesMock.mockClear();
    getDownloadURLMock.mockClear();
    getCountFromServerMock.mockClear();

    Object.keys(store).forEach((collectionName) => delete store[collectionName]);
  });

  it('returns published courses only by default and can include drafts', async () => {
    store.courses = {
      'course-1': makeCourse({ id: 'course-1', title: 'Publié', status: 'published' }),
      'course-2': makeCourse({ id: 'course-2', title: 'Brouillon', status: 'draft' }),
    };

    const { courseService } = await import('@/src/lib/firestore');

    await expect(courseService.getCourses()).resolves.toHaveLength(1);
    await expect(courseService.getCourses({ includeDrafts: true })).resolves.toHaveLength(2);
  });

  it('filters courses by level and filiere', async () => {
    store.courses = {
      'course-1': makeCourse({ id: 'course-1', levelId: '1bac', filiereId: 'sm', status: 'published' }),
      'course-2': makeCourse({ id: 'course-2', levelId: '1bac', filiereId: 'sc-exp', status: 'published' }),
      'course-3': makeCourse({ id: 'course-3', levelId: '2bac', filiereId: 'sm', status: 'published' }),
      'course-4': makeCourse({ id: 'course-4', levelId: '1bac', filiereIds: ['sm', 'sc-exp'], status: 'published' }),
    };

    const { courseService } = await import('@/src/lib/firestore');

    await expect(courseService.getCourses({ levelId: '1bac' })).resolves.toHaveLength(3);
    const smCourses = await courseService.getCourses({ levelId: '1bac', filiereId: 'sm' });
    expect(smCourses).toHaveLength(2);
    expect(smCourses).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'course-1' }), expect.objectContaining({ id: 'course-4' })])
    );
  });

  it('returns active chapters only by default and can include inactive ones for admin screens', async () => {
    store.chapters = {
      'chapter-1': makeChapter({ id: 'chapter-1', isActive: true }),
      'chapter-2': makeChapter({ id: 'chapter-2', isActive: false }),
    };

    const { curriculumService } = await import('@/src/lib/firestore');

    await expect(curriculumService.getChapters()).resolves.toHaveLength(1);
    await expect(curriculumService.getChapters({ includeInactive: true })).resolves.toHaveLength(2);
  });

  it('returns published exercises only by default and can include drafts', async () => {
    store.exercises = {
      'exercise-1': makeExercise({ id: 'exercise-1', status: 'published' }),
      'exercise-2': makeExercise({ id: 'exercise-2', status: 'draft' }),
    };

    const { exerciseService } = await import('@/src/lib/firestore');

    await expect(exerciseService.getExercises()).resolves.toHaveLength(1);
    await expect(exerciseService.getExercises({ includeDrafts: true })).resolves.toHaveLength(2);
  });

  it('filters exercises by linked course', async () => {
    store.exercises = {
      'exercise-1': makeExercise({ id: 'exercise-1', courseId: 'course-1', status: 'published' }),
      'exercise-2': makeExercise({ id: 'exercise-2', courseId: 'course-2', status: 'published' }),
      'exercise-3': makeExercise({ id: 'exercise-3', courseId: 'course-1', status: 'draft' }),
    };

    const { exerciseService } = await import('@/src/lib/firestore');

    await expect(exerciseService.getExercises({ courseId: 'course-1' })).resolves.toEqual([
      expect.objectContaining({ id: 'exercise-1' }),
    ]);
    await expect(exerciseService.getExercises({ courseId: 'course-1', includeDrafts: true })).resolves.toHaveLength(2);
  });

  it('returns fixed academic taxonomy without reading Firestore collections', async () => {
    store.cycles = {
      legacy: { id: 'legacy', name: 'Legacy cycle' },
    };
    store.levels = {
      legacy: { id: 'legacy', name: 'Legacy level', cycleId: 'legacy' },
    };
    store.filieres = {
      legacy: { id: 'legacy', name: 'Legacy filiere', levelIds: ['legacy'] },
    };

    const { cycleService, levelService, filiereService } = await import('@/src/lib/firestore');

    await expect(cycleService.getCycles()).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'college' }), expect.objectContaining({ id: 'lycee' })])
    );
    await expect(levelService.getLevels('college')).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: '1apic', cycleId: 'college' })])
    );
    await expect(filiereService.getFilieres()).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'sm' })])
    );
    await expect(filiereService.getFilieresByLevel('1bac')).resolves.toEqual([
      expect.objectContaining({ id: 'sm', name: 'Sciences Mathématiques' }),
      expect.objectContaining({ id: 'sc-exp', name: 'Sciences Expérimentales' }),
      expect.objectContaining({ id: 'lsh', name: 'Lettres et Sciences Humaines' }),
    ]);
    await expect(filiereService.getFilieresByLevel('2bac')).resolves.toEqual([
      expect.objectContaining({ id: 'sm', name: 'Sciences Mathématiques' }),
      expect.objectContaining({ id: 'sp', name: 'Sciences Expérimentales (PC/SVT)' }),
      expect.objectContaining({ id: 'eco', name: 'Sciences Économiques' }),
    ]);
    expect(getDocsMock).not.toHaveBeenCalledWith({ __collection: true, name: 'cycles' });
  });

  it('blocks course deletion when linked resources still exist', async () => {
    store.courses = {
      'course-1': makeCourse({ id: 'course-1' }),
    };
    store.resources = {
      'resource-1': makeResource({ id: 'resource-1', courseId: 'course-1' }),
    };

    const { courseService } = await import('@/src/lib/firestore');

    await expect(courseService.deleteCourse('course-1')).rejects.toThrow(
      'Impossible de supprimer ce cours tant que des ressources lui sont rattachées.'
    );
    expect(deleteDocMock).not.toHaveBeenCalled();
  });

  it('blocks course deletion when linked exercises still exist', async () => {
    store.courses = {
      'course-1': makeCourse({ id: 'course-1' }),
    };
    store.resources = {};
    store.exercises = {
      'exercise-1': makeExercise({ id: 'exercise-1', courseId: 'course-1' }),
    };

    const { courseService } = await import('@/src/lib/firestore');

    await expect(courseService.deleteCourse('course-1')).rejects.toThrow(
      'Impossible de supprimer ce cours tant que des devoirs lui sont rattachés.'
    );
    expect(deleteDocMock).not.toHaveBeenCalled();
  });

  it('deletes linked storage files and the course document when deletion is allowed', async () => {
    store.courses = {
      'course-1': makeCourse({
        id: 'course-1',
        pdfPath: 'courses/course-1.pdf',
        coverImageUrl: 'https://firebasestorage.googleapis.com/v0/b/demo/o/courses%2Fcovers%2Fcover.png?alt=media',
      }),
    };
    store.resources = {};

    const { courseService } = await import('@/src/lib/firestore');

    await courseService.deleteCourse('course-1');

    expect(deleteObjectMock).toHaveBeenCalledTimes(2);
    expect(deleteObjectMock).toHaveBeenNthCalledWith(1, { fullPath: 'courses/course-1.pdf' });
    expect(deleteObjectMock).toHaveBeenNthCalledWith(2, { fullPath: 'courses/covers/cover.png' });
    expect(deleteDocMock).toHaveBeenCalledWith({ collectionName: 'courses', id: 'course-1' });
  });

  it('skips storage cleanup for external links while still deleting the resource document', async () => {
    store.resources = {
      'resource-1': makeResource({
        id: 'resource-1',
        fileUrl: 'https://example.com/guide.pdf',
      }),
    };

    const { resourceService } = await import('@/src/lib/firestore');

    await resourceService.deleteResource('resource-1');

    expect(deleteObjectMock).not.toHaveBeenCalled();
    expect(deleteDocMock).toHaveBeenCalledWith({ collectionName: 'resources', id: 'resource-1' });
  });

  it('deletes storage assets for exercise files before removing the exercise document', async () => {
    store.exercises = {
      'exercise-1': makeExercise({
        id: 'exercise-1',
        filePath: 'exercises/exercise-1.pdf',
        correctionPath: 'exercises/exercise-1-correction.pdf',
      }),
    };

    const { exerciseService } = await import('@/src/lib/firestore');

    await exerciseService.deleteExercise('exercise-1');

    expect(deleteObjectMock).toHaveBeenCalledWith({ fullPath: 'exercises/exercise-1.pdf' });
    expect(deleteObjectMock).toHaveBeenCalledWith({ fullPath: 'exercises/exercise-1-correction.pdf' });
    expect(deleteDocMock).toHaveBeenCalledWith({ collectionName: 'exercises', id: 'exercise-1' });
  });

  it('saves site settings into the dedicated settings document', async () => {
    const { settingsService } = await import('@/src/lib/firestore');

    await settingsService.saveSiteSettings(makeSiteSettings({ siteName: 'Math QA' }));

    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'settings', id: 'site' },
      expect.objectContaining({ siteName: 'Math QA' }),
      { merge: true }
    );
  });

  it('updates user roles only in the active database', async () => {
    const { userService } = await import('@/src/lib/firestore');

    await userService.updateUserRole('user-1', 'admin');

    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'users', id: 'user-1' },
      expect.objectContaining({ uid: 'user-1', role: 'admin' }),
      { merge: true }
    );
  });

  it('stores admin email authorizations only in the active database', async () => {
    const { userService } = await import('@/src/lib/firestore');

    await userService.authorizeAdminEmail('New-Admin@example.com', 'admin-1');

    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'adminAuthorizations', id: 'new-admin@example.com' },
      expect.objectContaining({
        email: 'new-admin@example.com',
        isActive: true,
        createdByUid: 'admin-1',
      }),
      { merge: true }
    );
  });

  it('removes admin email authorizations only from the active database', async () => {
    const { userService } = await import('@/src/lib/firestore');

    await userService.revokeAdminEmail('New-Admin@example.com');

    expect(deleteDocMock).toHaveBeenCalledTimes(1);
    expect(deleteDocMock).toHaveBeenCalledWith({
      collectionName: 'adminAuthorizations',
      id: 'new-admin@example.com',
    });
  });

  // --- Regressions de securite (audit du 03/08/2026) ---

  it('C-01: demoting an admin also removes the email authorization', async () => {
    const { userService } = await import('@/src/lib/firestore');

    store.adminAuthorizations = {
      'bob@example.com': { email: 'bob@example.com', isActive: true },
    };
    store.users = { 'bob-uid': { uid: 'bob-uid', email: 'bob@example.com', role: 'admin' } };

    await userService.updateUserRole('bob-uid', 'user', 'Bob@Example.com');

    // Sans cette suppression, l'utilisateur serait re-promu admin a sa reconnexion suivante.
    expect(deleteDocMock).toHaveBeenCalledWith({
      collectionName: 'adminAuthorizations',
      id: 'bob@example.com',
    });
    expect(store.adminAuthorizations['bob@example.com']).toBeUndefined();
    expect(store.users['bob-uid'].role).toBe('user');
  });

  it('C-01: promoting a user creates the email authorization', async () => {
    const { userService } = await import('@/src/lib/firestore');

    await userService.updateUserRole('carol-uid', 'admin', 'Carol@Example.com');

    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'adminAuthorizations', id: 'carol@example.com' },
      expect.objectContaining({ email: 'carol@example.com', isActive: true }),
      { merge: true }
    );
    expect(store.users['carol-uid'].role).toBe('admin');
  });

  it('C-01: revoking an email authorization also clears the mirrored role', async () => {
    const { userService } = await import('@/src/lib/firestore');

    store.users = { 'dave-uid': { uid: 'dave-uid', email: 'dave@example.com', role: 'admin' } };

    await userService.revokeAdminEmail('dave@example.com', 'dave-uid');

    expect(store.users['dave-uid'].role).toBe('user');
  });

  it('E-02: every collection listing is bounded by an explicit limit', async () => {
    const { courseService, exerciseService, resourceService, subjectService } = await import(
      '@/src/lib/firestore'
    );

    store.courses = { 'course-1': makeCourse({ id: 'course-1', status: 'published' }) };

    await courseService.getCourses();
    await exerciseService.getExercises();
    await resourceService.getResources();
    await subjectService.getSubjects();

    expect(getDocsMock).toHaveBeenCalled();

    for (const call of getDocsMock.mock.calls) {
      const target = call[0] as { __query?: boolean; constraints?: Array<{ type: string }> };
      expect(target.__query).toBe(true);
      expect((target.constraints || []).some((constraint) => constraint.type === 'limit')).toBe(true);
    }
  });

  it('lists every resource, page by page, so the newest ones are never cut off', async () => {
    const { resourceService } = await import('@/src/lib/firestore');

    store.resources = {};
    for (let index = 0; index < 650; index += 1) {
      const id = `res-${String(index).padStart(4, '0')}`;
      store.resources[id] = makeResource({
        id,
        status: 'published',
        createdAt: { toMillis: () => index, toDate: () => new Date(index) },
      } as never);
    }
    // Dernier identifiant mais ressource la plus recente : une lecture bornee a 200 la perdait.
    store.resources['zzz-newest'] = makeResource({
      id: 'zzz-newest',
      status: 'published',
      createdAt: { toMillis: () => 10_000, toDate: () => new Date(10_000) },
    } as never);
    getDocsMock.mockClear();

    const resources = await resourceService.getResources();

    expect(resources).toHaveLength(651);
    expect(resources[0].id).toBe('zzz-newest');
    expect(getDocsMock).toHaveBeenCalledTimes(2);
  });

  it('reads every page for each part of the site, up to the safety cap', async () => {
    const { courseService, exerciseService, LIST_ALL_MAX_PAGES, LIST_ALL_PAGE_SIZE } = await import(
      '@/src/lib/firestore'
    );

    store.courses = {};
    store.exercises = {};
    for (let index = 0; index < 1200; index += 1) {
      const id = `doc-${String(index).padStart(5, '0')}`;
      store.courses[id] = makeCourse({ id, status: 'published' });
      store.exercises[id] = makeExercise({ id, status: 'published' });
    }

    expect(await courseService.getCourses()).toHaveLength(1200);
    expect(await exerciseService.getExercises()).toHaveLength(1200);
    expect(LIST_ALL_PAGE_SIZE * LIST_ALL_MAX_PAGES).toBe(10_000);
  });

  it('E-02: the limit is capped even when a caller asks for more', async () => {
    const { courseService } = await import('@/src/lib/firestore');

    await courseService.getCourses({ maxResults: 100000 });

    const lastCall = getDocsMock.mock.calls.at(-1)?.[0] as {
      constraints?: Array<{ type: string; value?: number }>;
    };
    const limitConstraint = (lastCall.constraints || []).find((constraint) => constraint.type === 'limit');

    expect(limitConstraint?.value).toBe(500);
  });
});
