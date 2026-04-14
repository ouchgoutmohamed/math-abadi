import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import {
  makeChapter,
  makeCourse,
  makeExercise,
  makeExam,
  makeFiliere,
  makeLevel,
  makeResource,
  makeSiteSettings,
} from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  levelService: {
    getLevels: vi.fn(),
    deleteLevel: vi.fn(),
  },
  cycleService: {
    getCycles: vi.fn(),
  },
  curriculumService: {
    getChapters: vi.fn(),
    deleteChapter: vi.fn(),
  },
  filiereService: {
    getFilieres: vi.fn(),
    deleteFiliere: vi.fn(),
    saveFiliere: vi.fn(),
  },
  resourceService: {
    getResources: vi.fn(),
    deleteResource: vi.fn(),
  },
  courseService: {
    getCourses: vi.fn(),
  },
  exerciseService: {
    getExercises: vi.fn(),
    deleteExercise: vi.fn(),
  },
  examService: {
    getExams: vi.fn(),
    deleteExam: vi.fn(),
  },
  settingsService: {
    getSiteSettings: vi.fn(),
    saveSiteSettings: vi.fn(),
  },
  mediaService: {
    getMediaFiles: vi.fn(),
  },
}));

vi.mock('@/src/lib/firestore', () => ({
  levelService: services.levelService,
  cycleService: services.cycleService,
  curriculumService: services.curriculumService,
  filiereService: services.filiereService,
  resourceService: services.resourceService,
  courseService: services.courseService,
  exerciseService: services.exerciseService,
  examService: services.examService,
  settingsService: services.settingsService,
  mediaService: services.mediaService,
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import LevelList from '@/src/admin/pages/Levels/LevelList';
import ChapterList from '@/src/admin/pages/Chapters/ChapterList';
import FiliereList from '@/src/admin/pages/Filieres/FiliereList';
import ResourceList from '@/src/admin/pages/Resources/ResourceList';
import ExerciseList from '@/src/admin/pages/Exercises/ExerciseList';
import ExamList from '@/src/admin/pages/Exams/ExamList';
import Settings from '@/src/admin/pages/Settings';
import MediaLibrary from '@/src/admin/pages/MediaLibrary';

describe('Admin CRUD pages integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());

    services.levelService.getLevels.mockResolvedValue([]);
    services.levelService.deleteLevel.mockResolvedValue(undefined);
    services.cycleService.getCycles.mockResolvedValue([]);
    services.curriculumService.getChapters.mockResolvedValue([]);
    services.curriculumService.deleteChapter.mockResolvedValue(undefined);
    services.filiereService.getFilieres.mockResolvedValue([]);
    services.filiereService.deleteFiliere.mockResolvedValue(undefined);
    services.filiereService.saveFiliere.mockResolvedValue(undefined);
    services.resourceService.getResources.mockResolvedValue([]);
    services.resourceService.deleteResource.mockResolvedValue(undefined);
    services.courseService.getCourses.mockResolvedValue([]);
    services.exerciseService.getExercises.mockResolvedValue([]);
    services.exerciseService.deleteExercise.mockResolvedValue(undefined);
    services.examService.getExams.mockResolvedValue([]);
    services.examService.deleteExam.mockResolvedValue(undefined);
    services.settingsService.getSiteSettings.mockResolvedValue(makeSiteSettings());
    services.settingsService.saveSiteSettings.mockResolvedValue(undefined);
    services.mediaService.getMediaFiles.mockResolvedValue([]);
  });

  it('loads and deletes a level item', async () => {
    services.levelService.getLevels.mockResolvedValue([makeLevel({ id: 'level-1', name: '3ème année Collège' })]);
    services.cycleService.getCycles.mockResolvedValue([{ id: 'college', name: 'Collège', isActive: true, order: 1 }]);

    render(
      <MemoryRouter>
        <LevelList />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('3ème année Collège')).toBeInTheDocument());

    const buttons = screen.getAllByRole('button');
    await userEvent.click(buttons[buttons.length - 1]);

    await waitFor(() => {
      expect(services.levelService.deleteLevel).toHaveBeenCalledWith('level-1');
    });
  });

  it('shows firebase-friendly alert when chapter deletion fails', async () => {
    services.curriculumService.getChapters.mockResolvedValue([makeChapter({ id: 'chapter-1', title: 'Fonctions' })]);
    services.levelService.getLevels.mockResolvedValue([makeLevel({ id: 'level-1', name: '3ème année Collège' })]);
    services.curriculumService.deleteChapter.mockRejectedValue(
      new Error(
        JSON.stringify({
          error: 'Missing or insufficient permissions.',
          operationType: 'delete',
          path: 'chapters/chapter-1',
        })
      )
    );

    render(
      <MemoryRouter>
        <ChapterList />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Fonctions')).toBeInTheDocument());

    const buttons = screen.getAllByRole('button');
    await userEvent.click(buttons[buttons.length - 1]);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalledWith(expect.stringContaining('Permissions insuffisantes dans Firebase'));
    });
  });

  it('toggles filiere active status', async () => {
    services.filiereService.getFilieres.mockResolvedValue([
      makeFiliere({ id: 'filiere-1', name: 'Sciences Maths', isActive: true, levelIds: ['1apic'] }),
    ]);

    render(
      <MemoryRouter>
        <FiliereList />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Sciences Maths')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /active/i }));

    await waitFor(() => {
      expect(services.filiereService.saveFiliere).toHaveBeenCalledWith(
        'filiere-1',
        expect.objectContaining({ isActive: false })
      );
    });
  });

  it('deletes a resource and updates list', async () => {
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'resource-1', title: 'Support PDF', courseId: 'course-1', status: 'published' }),
    ]);
    services.courseService.getCourses.mockResolvedValue([makeCourse({ id: 'course-1', title: 'Algèbre' })]);

    render(
      <MemoryRouter>
        <ResourceList />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Support PDF')).toBeInTheDocument());

    const buttons = screen.getAllByRole('button');
    await userEvent.click(buttons[buttons.length - 1]);

    await waitFor(() => {
      expect(services.resourceService.deleteResource).toHaveBeenCalledWith('resource-1');
    });

    expect(screen.queryByText('Support PDF')).not.toBeInTheDocument();
  });

  it('renders exercise and exam errors and empty states', async () => {
    services.exerciseService.getExercises.mockRejectedValue(new Error('boom'));
    services.examService.getExams.mockResolvedValue([]);

    const { rerender } = render(
      <MemoryRouter>
        <ExerciseList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Impossible de charger les exercices.')).toBeInTheDocument();
    });

    rerender(
      <MemoryRouter>
        <ExamList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Aucun examen trouvé.')).toBeInTheDocument();
    });
  });

  it('loads and saves settings with normalized logo URL', async () => {
    services.settingsService.getSiteSettings.mockResolvedValue(
      makeSiteSettings({ logoUrl: 'https://example.com/logo.png' })
    );

    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Paramètres du site')).toBeInTheDocument());

    const logoInput = screen.getByPlaceholderText('Lien public web du logo ou partage Google Drive');
    await userEvent.clear(logoInput);
    await userEvent.type(logoInput, 'https://drive.google.com/file/d/demo123/view?usp=sharing');

    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
      expect(services.settingsService.saveSiteSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          logoUrl: 'https://drive.google.com/uc?export=download&id=demo123',
          logoPath: '',
        })
      );
    });

    expect(screen.getByText('Paramètres enregistrés avec succès.')).toBeInTheDocument();
  });

  it('shows media library list view and type filtering', async () => {
    services.mediaService.getMediaFiles.mockResolvedValue([
      {
        id: 'media-1',
        name: 'course-image.png',
        url: 'https://example.com/course-image.png',
        storagePath: 'media/course-image.png',
        size: 1024,
        type: 'image',
        contentType: 'image/png',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'media-2',
        name: 'exam.pdf',
        url: 'https://example.com/exam.pdf',
        storagePath: 'media/exam.pdf',
        size: 4096,
        type: 'pdf',
        contentType: 'application/pdf',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]);

    render(
      <MemoryRouter>
        <MediaLibrary />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('course-image.png')).toBeInTheDocument());

    await userEvent.selectOptions(screen.getByRole('combobox'), 'pdf');
    expect(screen.queryByText('course-image.png')).not.toBeInTheDocument();
    expect(screen.getByText('exam.pdf')).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    await userEvent.click(buttons[1]);

    expect(screen.getByRole('columnheader', { name: 'Type' })).toBeInTheDocument();
  });
});
