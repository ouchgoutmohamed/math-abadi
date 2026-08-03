import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

import {
  makeCourse,
  makeCycle,
  makeExercise,
  makeLevel,
  makeResource,
} from '@/src/test/fixtures';

const {
  cycleServiceMock,
  levelServiceMock,
  curriculumServiceMock,
  courseServiceMock,
  exerciseServiceMock,
  resourceServiceMock,
  getPublishedCountMock,
} = vi.hoisted(() => ({
  cycleServiceMock: { getCycles: vi.fn() },
  levelServiceMock: { getLevels: vi.fn() },
  curriculumServiceMock: { getChapters: vi.fn() },
  courseServiceMock: { getCourses: vi.fn() },
  exerciseServiceMock: { getExercises: vi.fn() },
  resourceServiceMock: { getResources: vi.fn() },
  getPublishedCountMock: vi.fn(),
}));

vi.mock('@/src/lib/firestore', () => ({
  cycleService: cycleServiceMock,
  levelService: levelServiceMock,
  curriculumService: curriculumServiceMock,
  courseService: courseServiceMock,
  exerciseService: exerciseServiceMock,
  resourceService: resourceServiceMock,
  getPublishedCount: getPublishedCountMock,
}));

import Home from '@/src/pages/Home';

describe('Home page integration', () => {
  beforeEach(() => {
    cycleServiceMock.getCycles.mockReset();
    levelServiceMock.getLevels.mockReset();
    curriculumServiceMock.getChapters.mockReset();
    courseServiceMock.getCourses.mockReset();
    exerciseServiceMock.getExercises.mockReset();
    resourceServiceMock.getResources.mockReset();
    getPublishedCountMock.mockReset();
  });

  it('uses published-only course data in public statistics and course popularity', async () => {
    cycleServiceMock.getCycles.mockResolvedValue([makeCycle()]);
    levelServiceMock.getLevels.mockResolvedValue([makeLevel()]);
    curriculumServiceMock.getChapters.mockResolvedValue([]);
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Fonctions publiées', status: 'published' }),
      makeCourse({ id: 'course-2', title: 'Brouillon', status: 'draft' }),
    ]);
    exerciseServiceMock.getExercises.mockResolvedValue([makeExercise()]);
    resourceServiceMock.getResources.mockResolvedValue([makeResource()]);
    getPublishedCountMock.mockResolvedValue(1);

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Cours publiés')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getAllByText('1+').length).toBeGreaterThanOrEqual(3);
    });

    expect(screen.queryByText('2+')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /fonctions publiées/i })).toHaveAttribute(
      'href',
      '/curriculum/college/1apic/course/course-1'
    );
  });

  it('bounds the number of courses fetched for the public homepage', async () => {
    cycleServiceMock.getCycles.mockResolvedValue([makeCycle()]);
    levelServiceMock.getLevels.mockResolvedValue([makeLevel()]);
    curriculumServiceMock.getChapters.mockResolvedValue([]);
    courseServiceMock.getCourses.mockResolvedValue([]);
    exerciseServiceMock.getExercises.mockResolvedValue([]);
    resourceServiceMock.getResources.mockResolvedValue([]);
    getPublishedCountMock.mockResolvedValue(0);

    render(
      <HelmetProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(getPublishedCountMock).toHaveBeenCalledWith('courses');
    });

    // Securite (audit E-02) : la page d'accueil ne doit jamais demander une collection entiere.
    for (const call of courseServiceMock.getCourses.mock.calls) {
      expect(call[0]).toBeDefined();
      expect(call[0].maxResults).toBeLessThanOrEqual(100);
    }

    // Les compteurs passent par l'agregation serveur, pas par un telechargement complet.
    expect(getPublishedCountMock).toHaveBeenCalledWith('exercises');
    expect(getPublishedCountMock).toHaveBeenCalledWith('resources');
    expect(exerciseServiceMock.getExercises).not.toHaveBeenCalled();
    expect(resourceServiceMock.getResources).not.toHaveBeenCalled();
  });
});
