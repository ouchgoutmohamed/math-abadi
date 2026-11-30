import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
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

function renderLevel(entry: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/curriculum/:cycleId/:levelId" element={<LevelPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

const lyceeSetup = () => {
  services.cycleService.getCycles.mockResolvedValue([makeCycle({ id: 'lycee', name: 'Lycée' })]);
  services.levelService.getLevels.mockResolvedValue([
    makeLevel({ id: '1bac', cycleId: 'lycee', name: '1ère année baccalauréat' }),
  ]);
  services.courseService.getCourses.mockResolvedValue([
    makeCourse({
      id: 'barycentre-sm',
      title: 'Barycentre',
      cycleId: 'lycee',
      levelId: '1bac',
      filiereIds: ['sm'],
      description: 'Chapitre 4 – 1ère année Bac Sciences Mathématiques : Barycentre. Au programme : barycentre de deux points.',
    }),
    makeCourse({
      id: 'logique-sm',
      title: 'Notions de logique',
      cycleId: 'lycee',
      levelId: '1bac',
      filiereIds: ['sm'],
      description: 'Chapitre 1 – 1ère année Bac Sciences Mathématiques : Notions de logique. Au programme : quantificateurs.',
    }),
    makeCourse({
      id: 'barycentre-se',
      title: 'Barycentre',
      cycleId: 'lycee',
      levelId: '1bac',
      filiereId: 'sc-exp',
      description: 'Chapitre 3 – 1ère année Bac Sciences Expérimentales : Barycentre.',
    }),
  ]);
};

describe('LevelPage integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.courseService.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Algèbre', levelId: '1apic', description: 'Chapitre 2 – 1ère année collège : Algèbre. Au programme : équations.' }),
      makeCourse({ id: 'course-2', title: 'Géométrie', levelId: '1apic', description: 'Chapitre 1 – 1ère année collège : Géométrie.' }),
    ]);
  });

  it('lists the lessons in programme order and links to the course route', async () => {
    renderLevel('/curriculum/college/1apic');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /3ème année collège/i })).toBeInTheDocument();
      expect(screen.getByText('Algèbre')).toBeInTheDocument();
    });

    const links = within(screen.getByRole('list')).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/curriculum/college/1apic/course/course-2',
      '/curriculum/college/1apic/course/course-1',
    ]);
    expect(links[0]).toHaveTextContent('Chapitre 1 : Géométrie');
    expect(links[1]).toHaveTextContent('Au programme : équations');
    expect(screen.queryByRole('group', { name: 'Filière' })).not.toBeInTheDocument();
    expect(services.courseService.getCourses).toHaveBeenCalledWith({ levelId: '1apic', includeDrafts: false });
  });

  it('shows only the lessons of the chosen filière, in chapter order', async () => {
    lyceeSetup();
    renderLevel('/curriculum/lycee/1bac?filiere=sm');

    await waitFor(() => {
      expect(screen.getByText('Notions de logique')).toBeInTheDocument();
    });

    const links = within(screen.getByRole('list')).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/curriculum/lycee/1bac/course/logique-sm?filiere=sm',
      '/curriculum/lycee/1bac/course/barycentre-sm?filiere=sm',
    ]);

    const filter = screen.getByRole('group', { name: 'Filière' });
    expect(within(filter).getByRole('link', { name: /Sciences Mathématiques/ })).toHaveAttribute('aria-current', 'true');
    // Pas encore de leçon en Lettres et Sciences Humaines : option désactivée.
    expect(within(filter).getByText('Lettres et Sciences Humaines').closest('[aria-disabled="true"]')).not.toBeNull();
    expect(localStorage.getItem('abadi-maths:filiere:1bac')).toBe('sm');
  });

  it('groups the lessons by filière when no filière is chosen', async () => {
    lyceeSetup();
    renderLevel('/curriculum/lycee/1bac');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sciences Mathématiques' })).toBeInTheDocument();
    });

    const sm = screen.getByRole('region', { name: 'Sciences Mathématiques' });
    const se = screen.getByRole('region', { name: 'Sciences Expérimentales' });
    expect(within(sm).getAllByRole('link', { name: /Barycentre/ })[0]).toHaveAttribute(
      'href',
      '/curriculum/lycee/1bac/course/barycentre-sm?filiere=sm'
    );
    expect(within(se).getByRole('link', { name: /Barycentre/ })).toHaveAttribute(
      'href',
      '/curriculum/lycee/1bac/course/barycentre-se?filiere=sc-exp'
    );
  });

  it('opens directly on the filière chosen during the last visit', async () => {
    lyceeSetup();
    localStorage.setItem('abadi-maths:filiere:1bac', 'sc-exp');
    renderLevel('/curriculum/lycee/1bac');

    await waitFor(() => {
      const filter = screen.getByRole('group', { name: 'Filière' });
      expect(within(filter).getByRole('link', { name: /Sciences Expérimentales/ })).toHaveAttribute('aria-current', 'true');
    });
    expect(screen.queryByText('Notions de logique')).not.toBeInTheDocument();
  });
});
