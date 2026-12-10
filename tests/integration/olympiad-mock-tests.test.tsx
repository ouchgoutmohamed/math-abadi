import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { OlympiadMockTest, OlympiadTheme } from '@/src/admin/types';

const services = vi.hoisted(() => ({
  olympiadService: { getThemes: vi.fn(), getMockTests: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({ olympiadService: services.olympiadService }));

import OlympiadMockTestsPage from '@/src/pages/olympiades/OlympiadMockTestsPage';
import OlympiadMockTestPage from '@/src/pages/olympiades/OlympiadMockTestPage';

const parite: OlympiadTheme = {
  id: 'parite',
  title: 'Parité : pair, impair',
  levelId: 'gamma',
  domain: 'arithmetique',
  order: 1,
  stars: 1,
  keywords: [],
  competitions: [],
  status: 'published',
};

const mockTest: OlympiadMockTest = {
  id: 'mt1',
  levelId: 'gamma',
  number: 1,
  title: 'Test blanc Gamma n°1',
  competition: 'ministere-regional',
  format: '2 exercices, 1 h, sans calculatrice',
  durationMin: 60,
  pointsPerExercise: 7,
  instructions: 'Rédige toutes tes réponses.',
  exercises: [
    { title: 'Somme', statement: 'Calculer $1 + 2 + 3$.', hints: ['Additionne.'], solution: 'On trouve $6$.', grading: 'Résultat : 7 pts.' },
    { title: 'Pair', statement: 'Montrer que $n(n+1)$ est pair.', hints: [], solution: 'L’un des deux est pair.', themeId: 'parite' },
  ],
  status: 'published',
};

function renderAt(entry: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/olympiades/tests-blancs" element={<OlympiadMockTestsPage />} />
          <Route path="/olympiades/tests-blancs/:levelId" element={<OlympiadMockTestsPage />} />
          <Route path="/olympiades/tests-blancs/:levelId/:number" element={<OlympiadMockTestPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  services.olympiadService.getThemes.mockResolvedValue([parite]);
  services.olympiadService.getMockTests.mockResolvedValue([mockTest]);
});

describe('Olympiades — tests blancs', () => {
  it('lists the mock tests by level', async () => {
    renderAt('/olympiades/tests-blancs');
    const link = await screen.findByRole('link', { name: /Test blanc Gamma n°1/ });
    expect(link).toHaveAttribute('href', '/olympiades/tests-blancs/gamma/1');
    expect(within(link).getByText('1 h')).toBeInTheDocument();
    expect(within(link).getByText('Commencer')).toBeInTheDocument();
  });

  it('shows « bientôt » for a level without mock test', async () => {
    renderAt('/olympiades/tests-blancs/alpha');
    expect(await screen.findByText('Les tests blancs arrivent bientôt.')).toBeInTheDocument();
  });

  it('runs a test: instructions, timed statements, then corrections and self-grading', async () => {
    const user = userEvent.setup();
    renderAt('/olympiades/tests-blancs/gamma/1');

    // Avant : format et consignes, aucun énoncé.
    expect(await screen.findByRole('heading', { level: 1, name: 'Test blanc Gamma n°1' })).toBeInTheDocument();
    expect(screen.getByText('Rédige toutes tes réponses.')).toBeInTheDocument();
    expect(screen.queryByText('Somme', { exact: false })).not.toBeInTheDocument();

    // Pendant : chrono, un énoncé à la fois, sans indication ni correction.
    await user.click(screen.getByRole('button', { name: /Démarrer le chrono/ }));
    expect(screen.getByRole('timer')).toHaveTextContent('01:00:00');
    expect(screen.getByRole('heading', { name: /Exercice 1 \/ 2/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /indication/i })).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('olymp-mock-mt1') || '{}').startedAt).toEqual(expect.any(Number));
    await user.click(screen.getByRole('button', { name: /Exercice suivant/ }));
    expect(screen.getByRole('heading', { name: /Exercice 2 \/ 2/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Terminer/ }));
    await user.click(screen.getByRole('button', { name: 'Oui, terminer' }));

    // Après : corrections en 3 couches, barème, note et thèmes à revoir.
    expect(screen.getByRole('heading', { name: /Test terminé en/ })).toBeInTheDocument();
    expect(screen.getByText('Résultat : 7 pts.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'J’ai réussi seul' })).not.toBeInTheDocument();
    const grades = screen.getAllByRole('group');
    await user.click(within(grades[0]).getByRole('button', { name: '7' }));
    await user.click(within(grades[1]).getByRole('button', { name: '2' }));
    expect(screen.getByText('9 / 14 pts')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Parité : pair, impair' })).toHaveAttribute('href', '/olympiades/gamma/arithmetique/parite-pair-impair');
    expect(JSON.parse(window.localStorage.getItem('olymp-mock-mt1') || '{}').scores).toEqual([7, 2]);

    await user.click(screen.getByRole('button', { name: /Recommencer le test/ }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Démarrer le chrono/ })).toBeInTheDocument());
    expect(window.localStorage.getItem('olymp-mock-mt1')).toBeNull();
  });

  it('shows a not-found message for an unknown test', async () => {
    renderAt('/olympiades/tests-blancs/gamma/9');
    expect(await screen.findByText('Ce test blanc est introuvable.')).toBeInTheDocument();
  });
});
