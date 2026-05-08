import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { makeCourse, makeCycle, makeExercise, makeLevel, makeResource } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  courseService: { getCourse: vi.fn() },
  resourceService: { getResources: vi.fn() },
  exerciseService: { getExercises: vi.fn() },
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: services.courseService,
  resourceService: services.resourceService,
  exerciseService: services.exerciseService,
  cycleService: services.cycleService,
  levelService: services.levelService,
}));

import CoursePage from '@/src/pages/CoursePage';

describe('CoursePage integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.courseService.getCourse.mockResolvedValue(makeCourse({ id: 'course-1', title: 'Cours fonctions' }));
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'resource-1', title: 'Fiche de révision', courseId: 'course-1' }),
    ]);
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({ id: 'exercise-1', title: 'Devoir fonctions', courseId: 'course-1' }),
    ]);
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
  });

  it('shows linked resources and exercises above course content', async () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/curriculum/college/1apic/course/course-1']}>
          <Routes>
            <Route path="/curriculum/:cycleId/:levelId/course/:courseId" element={<CoursePage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Cours fonctions' })).toBeInTheDocument();
    });

    expect(services.resourceService.getResources).toHaveBeenCalledWith({ courseId: 'course-1', includeDrafts: false });
    expect(services.exerciseService.getExercises).toHaveBeenCalledWith({ courseId: 'course-1', includeDrafts: false });

    const resource = screen.getByText('Fiche de révision');
    const exercise = screen.getByText('Devoir fonctions');
    const content = screen.getByRole('heading', { name: 'Contenu du cours' });

    expect(resource.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(exercise.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
