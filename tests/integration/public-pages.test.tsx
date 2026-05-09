import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

import { makeCycle, makeExam, makeExercise, makeFiliere, makeLevel, makeResource } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  resourceService: { getResources: vi.fn() },
  exerciseService: { getExercises: vi.fn() },
  examService: { getExams: vi.fn() },
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
  filiereService: { getFilieres: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  resourceService: services.resourceService,
  exerciseService: services.exerciseService,
  examService: services.examService,
  cycleService: services.cycleService,
  levelService: services.levelService,
  filiereService: services.filiereService,
}));

import ResourcesPage from '@/src/pages/ResourcesPage';
import ExercisesPage from '@/src/pages/ExercisesPage';
import ExamsPage from '@/src/pages/ExamsPage';

function renderPublic(ui: React.ReactElement) {
  return render(
    <HelmetProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </HelmetProvider>
  );
}

describe('Public pages integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.resourceService.getResources.mockResolvedValue([]);
    services.exerciseService.getExercises.mockResolvedValue([]);
    services.examService.getExams.mockResolvedValue([]);
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.filiereService.getFilieres.mockResolvedValue([makeFiliere()]);
  });

  it('loads resources from published endpoint and supports search', async () => {
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'resource-1', title: 'Guide Fonctions', type: 'pdf' }),
      makeResource({ id: 'resource-2', title: 'Analyse 1', type: 'video' }),
    ]);

    renderPublic(<ResourcesPage />);

    await waitFor(() => {
      expect(screen.getByText('Guide Fonctions')).toBeInTheDocument();
      expect(screen.getByText('Analyse 1')).toBeInTheDocument();
    });

    expect(services.resourceService.getResources).toHaveBeenCalledWith();

    const searchInput = screen.getByPlaceholderText('Rechercher un document...');
    await userEvent.type(searchInput, 'Fonctions');

    expect(screen.getByText('Guide Fonctions')).toBeInTheDocument();
    expect(screen.queryByText('Analyse 1')).not.toBeInTheDocument();
  });

  it('shows retry flow for exercises errors', async () => {
    services.exerciseService.getExercises
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce([makeExercise({ id: 'exercise-1', title: 'Série 1', level: 'Collège' })]);

    renderPublic(<ExercisesPage />);

    await waitFor(() => {
      expect(screen.getByText('Impossible de charger les devoirs publiés.')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));

    await waitFor(() => {
      expect(screen.getByText('Série 1')).toBeInTheDocument();
    });

    expect(services.exerciseService.getExercises).toHaveBeenCalledTimes(2);
  });

  it('renders exams empty and search states', async () => {
    services.examService.getExams.mockResolvedValue([
      makeExam({ id: 'exam-1', title: 'Bac Maths 2025', year: 2025, subject: 'Math' }),
    ]);

    renderPublic(<ExamsPage />);

    await waitFor(() => {
      expect(screen.getByText('Bac Maths 2025')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Rechercher un examen...');
    await userEvent.type(searchInput, 'introuvable');

    expect(screen.getByText('Aucun examen trouvé pour votre recherche.')).toBeInTheDocument();
  });

  it('filters exams by filiere', async () => {
    services.filiereService.getFilieres.mockResolvedValue([
      makeFiliere({ id: 'sm', name: 'Sciences Mathématiques' }),
      makeFiliere({ id: 'sc-exp', name: 'Sciences Expérimentales' }),
    ]);
    services.examService.getExams.mockResolvedValue([
      makeExam({ id: 'exam-sm', title: 'Bac Sciences Mathématiques', filiereIds: ['sm'] }),
      makeExam({ id: 'exam-shared', title: 'Bac Commun', filiereIds: ['sm', 'sc-exp'] }),
      makeExam({ id: 'exam-sc-exp', title: 'Bac Sciences Expérimentales', filiereIds: ['sc-exp'] }),
    ]);

    renderPublic(<ExamsPage />);

    await waitFor(() => {
      expect(screen.getByText('Bac Sciences Mathématiques')).toBeInTheDocument();
      expect(screen.getByText('Bac Sciences Expérimentales')).toBeInTheDocument();
    });

    await userEvent.selectOptions(screen.getByLabelText('Filtrer par filière'), 'sm');

    expect(screen.getByText('Bac Sciences Mathématiques')).toBeInTheDocument();
    expect(screen.getByText('Bac Commun')).toBeInTheDocument();
    expect(screen.queryByText('Bac Sciences Expérimentales')).not.toBeInTheDocument();
  });
});
