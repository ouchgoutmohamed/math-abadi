import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { makeChapter, makeCycle, makeLevel } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
  curriculumService: { getChapters: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  cycleService: services.cycleService,
  levelService: services.levelService,
  curriculumService: services.curriculumService,
}));

import LevelPage from '@/src/pages/LevelPage';

describe('LevelPage integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.curriculumService.getChapters.mockResolvedValue([makeChapter()]);
  });

  it('describes chapters as containing courses and devoirs', async () => {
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

    expect(
      screen.getByText(/chaque chapitre comprend des cours détaillés, des PDF, des vidéos et des devoirs/i)
    ).toBeInTheDocument();
    expect(services.curriculumService.getChapters).toHaveBeenCalledWith('1apic');
  });
});
