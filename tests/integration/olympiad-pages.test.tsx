import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { OlympiadExercise, OlympiadTheme, Resource } from '@/src/admin/types';

const services = vi.hoisted(() => ({
  olympiadService: { getThemes: vi.fn(), getExercises: vi.fn(), getEvents: vi.fn().mockResolvedValue([]) },
  resourceService: { getResources: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  olympiadService: services.olympiadService,
  resourceService: services.resourceService,
}));

import OlympiadHomePage from '@/src/pages/olympiades/OlympiadHomePage';
import OlympiadLevelPage from '@/src/pages/olympiades/OlympiadLevelPage';
import OlympiadThemePage from '@/src/pages/olympiades/OlympiadThemePage';
import OlympiadSeriesPage from '@/src/pages/olympiades/OlympiadSeriesPage';

const theme = (overrides: Partial<OlympiadTheme> = {}): OlympiadTheme => ({
  id: 'tiroirs',
  title: 'Principe des tiroirs',
  titleAr: 'مبدأ الأدراج',
  levelId: 'beta',
  domain: 'combinatoire',
  order: 3,
  stars: 2,
  keywords: ['pigeonhole', 'existence'],
  competitions: ['mmc-junior'],
  teacherNotes: 'Faire dire : mes objets sont…, mes tiroirs sont…',
  status: 'published',
  ...overrides,
});

const exercise = (overrides: Partial<OlympiadExercise> = {}): OlympiadExercise => ({
  id: 'e1',
  themeId: 'tiroirs',
  levelId: 'beta',
  domain: 'combinatoire',
  seriesType: 'entrainement',
  order: 1,
  title: 'Deux consécutifs',
  stars: 2,
  statement: 'On choisit 51 nombres dans $\\{1,\\dots,100\\}$.',
  hints: ['Fais 50 paires.', 'Les paires $\\{2k-1, 2k\\}$.'],
  solution: 'Deux nombres sont dans la même paire.',
  status: 'published',
  ...overrides,
});

const resource = (overrides: Partial<Resource> = {}): Resource => ({
  id: 'r1',
  title: 'Fiche méthode',
  description: '',
  type: 'pdf',
  status: 'published',
  courseId: 'tiroirs',
  section: 'olympiades',
  seriesType: 'fiche-methode',
  audience: 'tous',
  pdfUrl: 'https://example.com/fiche.pdf',
  ...overrides,
});

function renderAt(entry: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/olympiades" element={<OlympiadHomePage />} />
          <Route path="/olympiades/:levelId" element={<OlympiadLevelPage />} />
          <Route path="/olympiades/:levelId/:domain" element={<OlympiadLevelPage />} />
          <Route path="/olympiades/:levelId/:domain/:themeSlug" element={<OlympiadThemePage />} />
          <Route path="/olympiades/:levelId/:domain/:themeSlug/:seriesType" element={<OlympiadSeriesPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  services.olympiadService.getThemes.mockResolvedValue([
    theme(),
    theme({ id: 'invariants', title: 'Invariants', order: 5 }),
    theme({ id: 'gamma-parite', title: 'Parité', levelId: 'gamma', domain: 'arithmetique', order: 1 }),
  ]);
  services.olympiadService.getExercises.mockResolvedValue([
    exercise(),
    exercise({ id: 'e2', seriesType: 'bon-depart', title: 'Chaussettes', hints: [], solution: 'Réponse : 5.' }),
  ]);
  services.resourceService.getResources.mockResolvedValue([
    resource(),
    resource({ id: 'r2', title: 'Entraînement – énoncés', seriesType: 'entrainement', fileVariant: 'enonces', audience: 'eleve' }),
    resource({ id: 'r3', title: 'Entraînement – corrigé prof', seriesType: 'entrainement', fileVariant: 'corrige-prof', audience: 'professeur' }),
  ]);
});

describe('Olympiades — public pages', () => {
  it('shows the 5 level cards and recommends a level', async () => {
    renderAt('/olympiades');
    expect(screen.getByRole('heading', { level: 1, name: 'Olympiades de mathématiques' })).toBeInTheDocument();
    for (const name of ['Gamma', 'Bêta', 'Alpha', 'Élite', 'Université']) {
      expect(screen.getByText(name, { selector: 'p' })).toBeInTheDocument();
    }
    await waitFor(() => expect(screen.getByText('2 thèmes')).toBeInTheDocument());

    await userEvent.selectOptions(screen.getByLabelText('Ta classe'), '3ac');
    expect(screen.getByRole('status')).toHaveTextContent('Niveau conseillé : Bêta');
    expect(screen.getByRole('link', { name: /Aller au niveau Bêta/ })).toHaveAttribute('href', '/olympiades/beta');
  });

  it('lists the themes of a domain and remembers the ones done', async () => {
    renderAt('/olympiades/beta/combinatoire');
    const list = await screen.findByRole('list');
    const links = within(list).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/olympiades/beta/combinatoire/principe-des-tiroirs',
      '/olympiades/beta/combinatoire/invariants',
    ]);

    await userEvent.click(screen.getByLabelText('Principe des tiroirs : thème fait'));
    expect(JSON.parse(window.localStorage.getItem('olymp-themes-done') || '[]')).toEqual(['tiroirs']);
    expect(screen.getByLabelText(/Ma progression : 1 thèmes faits sur 2/)).toBeInTheDocument();
  });

  it('shows the theme documents, hides the teacher file from students and links the online series', async () => {
    renderAt('/olympiades/beta/combinatoire/principe-des-tiroirs');
    expect(await screen.findByRole('heading', { level: 1, name: 'Principe des tiroirs' })).toBeInTheDocument();
    expect(screen.getByText('مبدأ الأدراج')).toBeInTheDocument();
    expect(screen.getByText('pigeonhole')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Thème suivant.*Invariants/ })).toHaveAttribute('href', '/olympiades/beta/combinatoire/invariants');

    // Fiche méthode ouverte d'emblée, commune (bleu).
    expect(screen.getByRole('link', { name: /^Fiche méthode : télécharger en PDF/ })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Entraînement \(1\)/ }));
    expect(screen.getByText('Énoncés')).toBeInTheDocument();
    expect(screen.queryByText('Corrigé professeur')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Faire en ligne \(1 exercice\)/ })).toHaveAttribute(
      'href',
      '/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Professeur' }));
    expect(screen.getByText('Conseils pour animer la séance')).toBeInTheDocument();
    // Le bloc ouvert reste ouvert d'une version à l'autre.
    expect(screen.getByText('Corrigé professeur')).toBeInTheDocument();
  });

  it('shows the two QCM games with the olympiad labels, « Je vérifie la méthode » first', async () => {
    const game = (mode: string, title: string) =>
      JSON.stringify({ title, mode, questions: [{ type: 'vrai_faux', question: 'Vrai ?', answer: true }] });
    services.resourceService.getResources.mockResolvedValue([
      resource({ id: 'q-exo', type: 'quiz', seriesType: '', title: 'Tiroirs — Je m’entraîne', quizJson: game('exercices', 'A') }),
      resource({ id: 'q-rev', type: 'quiz', seriesType: '', title: 'Tiroirs — Je vérifie la méthode', quizJson: game('revision', 'B') }),
    ]);
    renderAt('/olympiades/beta/combinatoire/principe-des-tiroirs');
    const practice = await screen.findByRole('region', { name: 'S\'entraîner' });
    const labels = within(practice)
      .getAllByText(/^(Je vérifie la méthode|Je m’entraîne)$/)
      .map((element) => element.textContent);
    expect(labels).toEqual(['Je vérifie la méthode', 'Je m’entraîne']);
    expect(within(practice).queryByText('Réviser le cours')).not.toBeInTheDocument();
  });

  it('opens hints one by one, then the solution after a confirmation', async () => {
    renderAt('/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement');
    expect(await screen.findByText(/On choisit 51 nombres/)).toBeInTheDocument();
    expect(screen.queryByText('Fais 50 paires.')).not.toBeInTheDocument();
    expect(screen.queryByText('Deux nombres sont dans la même paire.')).not.toBeInTheDocument();

    // Correction demandée sans indication : on propose d'abord l'indication.
    await userEvent.click(screen.getByRole('button', { name: 'Voir la correction' }));
    expect(screen.getByText('Tu as cherché au moins 5 minutes ?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Voir d’abord l’indication/ }));
    expect(screen.getByText('Fais 50 paires.')).toBeInTheDocument();
    expect(screen.queryByText('Tu as cherché au moins 5 minutes ?')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Indication suivante (2/2)' }));
    expect(screen.getByText('Indication 2')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Indication suivante/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Voir la correction' }));
    expect(screen.getByText('Deux nombres sont dans la même paire.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'J’ai réussi seul' }));
    expect(JSON.parse(window.localStorage.getItem('olymp-exercises') || '{}')).toEqual({ e1: 'seul' });
    expect(screen.getByRole('link', { name: 'Pour un bon départ' })).toHaveAttribute(
      'href',
      '/olympiades/beta/combinatoire/principe-des-tiroirs/bon-depart'
    );
  });

  it('says when a theme or a level does not exist', async () => {
    renderAt('/olympiades/beta/combinatoire/inconnu');
    expect(await screen.findByText('Ce thème est introuvable.')).toBeInTheDocument();
  });
});
