import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeCourse } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  courseService: {
    getCourses: vi.fn(),
  },
  resourceService: {
    getResource: vi.fn(),
    saveResource: vi.fn(),
  },
  exerciseService: {
    getExercise: vi.fn(),
    saveExercise: vi.fn(),
  },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: services.courseService,
  resourceService: services.resourceService,
  exerciseService: services.exerciseService,
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import ResourceForm from '@/src/admin/pages/Resources/ResourceForm';
import ExerciseForm from '@/src/admin/pages/Exercises/ExerciseForm';

describe('Admin course-linked forms integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.courseService.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Cours fonctions', cycleId: 'college', levelId: '1apic' }),
    ]);
    services.resourceService.saveResource.mockResolvedValue('resource-1');
    services.exerciseService.saveExercise.mockResolvedValue('exercise-1');
  });

  it('ResourceForm selects a course and saves course metadata without chapter selection', async () => {
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    expect(screen.queryByText('Chapitre')).not.toBeInTheDocument();

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Fiche ressource');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    const resourceCourseSelect = screen.getByRole('option', { name: 'Cours fonctions' }).closest('select');
    expect(resourceCourseSelect).toBeTruthy();
    await userEvent.selectOptions(resourceCourseSelect!, 'course-1');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Fiche ressource',
          cycleId: 'college',
          levelId: '1apic',
          courseId: 'course-1',
          chapterId: '',
        })
      );
    });
  });

  it('ResourceForm saves the lesson document category, version and links', async () => {
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Cours version élève');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByRole('option', { name: 'Cours fonctions' }).closest('select')!, 'course-1');
    await userEvent.selectOptions(screen.getByLabelText('Catégorie'), 'cours');
    await userEvent.selectOptions(screen.getByLabelText('Version'), 'eleve');
    await userEvent.type(screen.getByLabelText('Lien PDF'), 'https://example.com/cours.pdf');
    await userEvent.type(screen.getByLabelText('Lien LaTeX'), 'https://example.com/cours.tex');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          category: 'cours',
          audience: 'eleve',
          pdfUrl: 'https://example.com/cours.pdf',
          wordUrl: '',
          latexUrl: 'https://example.com/cours.tex',
        })
      );
    });
  });

  it('ExerciseForm selects a course and saves course metadata without chapter selection', async () => {
    render(
      <MemoryRouter>
        <ExerciseForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter un devoir')).toBeInTheDocument());

    expect(screen.queryByText('Chapitre')).not.toBeInTheDocument();

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Devoir fonctions');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    const exerciseCourseSelect = screen.getByRole('option', { name: 'Cours fonctions' }).closest('select');
    expect(exerciseCourseSelect).toBeTruthy();
    await userEvent.selectOptions(exerciseCourseSelect!, 'course-1');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.exerciseService.saveExercise).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Devoir fonctions',
          cycleId: 'college',
          levelId: '1apic',
          courseId: 'course-1',
          chapterId: '',
        })
      );
    });
  });
});
