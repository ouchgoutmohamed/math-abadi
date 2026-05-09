import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { makeCourse, makeCycle, makeLevel } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
  courseService: { getCourses: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  cycleService: services.cycleService,
  levelService: services.levelService,
  courseService: services.courseService,
}));

import LevelPage from '@/src/pages/LevelPage';

describe('LevelPage integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.courseService.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Algèbre', levelId: '1apic' }),
      makeCourse({ id: 'course-2', title: 'Géométrie', levelId: '1apic' }),
    ]);
  });

  it('shows courses directly and links to the chapterless course route', async () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/curriculum/college/1apic']}>
          <Routes>
            <Route path="/curriculum/:cycleId/:levelId" element={<LevelPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /3ème année collège/i })).toBeInTheDocument();
    });

    expect(screen.getByText('Algèbre')).toBeInTheDocument();
    expect(screen.getByText('Géométrie')).toBeInTheDocument();
    expect(screen.queryByText(/chapitre/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /ouvrir le cours/i })[0]).toHaveAttribute(
      'href',
      '/curriculum/college/1apic/course/course-1'
    );
    expect(services.courseService.getCourses).toHaveBeenCalledWith({ levelId: '1apic', includeDrafts: false });
  });

  it('filters courses by supported filiere query values', async () => {
    services.cycleService.getCycles.mockResolvedValue([makeCycle({ id: 'lycee', name: 'Lycée' })]);
    services.levelService.getLevels.mockResolvedValue([
      makeLevel({ id: '1bac', cycleId: 'lycee', name: '1ère année baccalauréat' }),
    ]);
    services.courseService.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-sm', title: 'Limites SM', cycleId: 'lycee', levelId: '1bac', filiereIds: ['sm', 'sc-exp'] }),
      makeCourse({ id: 'course-sc-exp', title: 'Limites Sciences Expérimentales', cycleId: 'lycee', levelId: '1bac', filiereId: 'sc-exp' }),
    ]);

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/curriculum/lycee/1bac?filiere=sm']}>
          <Routes>
            <Route path="/curriculum/:cycleId/:levelId" element={<LevelPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Limites SM')).toBeInTheDocument();
    });

    expect(screen.queryByText('Limites Sciences Expérimentales')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ouvrir le cours/i })).toHaveAttribute(
      'href',
      '/curriculum/lycee/1bac/course/course-sm?filiere=sm'
    );
  });
});
