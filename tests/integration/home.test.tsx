import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

import {
  makeChapter,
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
} = vi.hoisted(() => ({
  cycleServiceMock: { getCycles: vi.fn() },
  levelServiceMock: { getLevels: vi.fn() },
  curriculumServiceMock: { getChapters: vi.fn() },
  courseServiceMock: { getCourses: vi.fn() },
  exerciseServiceMock: { getExercises: vi.fn() },
  resourceServiceMock: { getResources: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  cycleService: cycleServiceMock,
  levelService: levelServiceMock,
  curriculumService: curriculumServiceMock,
  courseService: courseServiceMock,
  exerciseService: exerciseServiceMock,
  resourceService: resourceServiceMock,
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
  });

  it('uses published-only course data in public statistics and chapter popularity', async () => {
    cycleServiceMock.getCycles.mockResolvedValue([makeCycle()]);
    levelServiceMock.getLevels.mockResolvedValue([makeLevel()]);
    curriculumServiceMock.getChapters.mockResolvedValue([
      makeChapter({ id: 'chapter-1', title: 'Fonctions' }),
      makeChapter({ id: 'chapter-2', title: 'Probabilités' }),
    ]);
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Publié', chapterId: 'chapter-1', status: 'published' }),
      makeCourse({ id: 'course-2', title: 'Brouillon', chapterId: 'chapter-2', status: 'draft' }),
    ]);
    exerciseServiceMock.getExercises.mockResolvedValue([makeExercise()]);
    resourceServiceMock.getResources.mockResolvedValue([makeResource()]);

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

    expect(screen.queryByText('2+')).not.toBeInTheDocument();
    expect(screen.getAllByText('1+').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole('link', { name: /fonctions/i })).toBeInTheDocument();
  });
});
