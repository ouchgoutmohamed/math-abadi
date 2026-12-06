import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

const QUIZ_JSON = JSON.stringify({
  title: 'Révision express',
  mode: 'revision',
  questions: [
    { type: 'qcm4', question: 'Combien font $2+2$ ?', choices: ['4', '3', '5', '22'], topic: 'Calcul' },
    { type: 'vrai_faux', question: '7 est premier.', answer: true, topic: 'Nombres premiers' },
  ],
});

function renderCoursePage() {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/curriculum/college/1apic/course/course-1']}>
        <Routes>
          <Route path="/curriculum/:cycleId/:levelId/course/:courseId" element={<CoursePage />} />
          {/* Ancienne adresse : la page passe à l'adresse lisible de la leçon. */}
          <Route path="/:sectionSlug/:lessonSlug" element={<CoursePage cycleId="college" levelId="1apic" courseId="course-1" />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('CoursePage integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.courseService.getCourse.mockResolvedValue(
      makeCourse({
        id: 'course-1',
        title: 'Cours fonctions',
        tags: ['abdellahabadi.com', 'Abdellah Abadi'],
        keywords: ['PGCD', 'PPCM', 'nombres premiers'],
      })
    );
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'resource-1', title: 'Fiche de révision', courseId: 'course-1' }),
    ]);
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({ id: 'exercise-1', title: 'Devoir fonctions', courseId: 'course-1' }),
    ]);
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
  });

  it('shows the lesson keywords instead of the course tags, and hides the removed blocks', async () => {
    renderCoursePage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Cours fonctions' })).toBeInTheDocument();
    });

    expect(services.resourceService.getResources).toHaveBeenCalledWith({ courseId: 'course-1', includeDrafts: false });
    expect(services.exerciseService.getExercises).toHaveBeenCalledWith({ courseId: 'course-1', includeDrafts: false });

    const keywords = screen.getByRole('list', { name: 'Mots-clés de la leçon' });
    expect(within(keywords).getAllByRole('listitem').map((item) => item.textContent?.trim())).toEqual([
      'PGCD',
      'PPCM',
      'nombres premiers',
    ]);
    expect(screen.queryByText('abdellahabadi.com')).not.toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'Contenu du cours' })).not.toBeInTheDocument();
    expect(screen.queryByText('Résumé du cours')).not.toBeInTheDocument();
    expect(screen.queryByText('Objectifs pédagogiques')).not.toBeInTheDocument();
    expect(screen.queryByText('Télécharger le PDF')).not.toBeInTheDocument();
    expect(screen.queryByText('Description du cours')).not.toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Autres ressources et devoirs' })).toBeInTheDocument();
    expect(screen.getByText('Fiche de révision')).toBeInTheDocument();
    expect(screen.getByText('Devoir fonctions')).toBeInTheDocument();
  });

  it('places « S’entraîner » right after « Documents de la leçon » in the page order', async () => {
    renderCoursePage();

    const documents = await screen.findByRole('heading', { name: 'Documents de la leçon' });
    const practice = screen.getByRole('heading', { name: "S'entraîner" });
    const others = screen.getByRole('heading', { name: 'Autres ressources et devoirs' });

    expect(documents.compareDocumentPosition(practice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(practice.compareDocumentPosition(others) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Jeux QCM bientôt disponibles.')).toBeInTheDocument();
  });

  it('moves the course PDF into « Documents de la leçon »', async () => {
    services.courseService.getCourse.mockResolvedValue(
      makeCourse({
        id: 'course-1',
        title: 'Barycentre – Cours (version élève)',
        pdfUrl: 'https://example.com/barycentre.pdf',
      })
    );
    services.resourceService.getResources.mockResolvedValue([]);
    services.exerciseService.getExercises.mockResolvedValue([]);

    renderCoursePage();

    const link = await screen.findByRole('link', { name: 'Cours – Version élève : télécharger en PDF' });
    expect(link).toHaveAttribute('href', 'https://example.com/barycentre.pdf');
    expect(screen.queryByText('Télécharger le PDF')).not.toBeInTheDocument();
  });

  it('shows classified documents with a student / teacher toggle and common documents in blue', async () => {
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'r-cours-eleve', title: 'Cours élève', category: 'cours', audience: 'eleve', fileUrl: '', pdfUrl: 'https://example.com/cours-eleve.pdf', wordUrl: 'https://example.com/cours-eleve.docx' }),
      makeResource({ id: 'r-cours-prof', title: 'Cours prof', category: 'cours', audience: 'professeur', fileUrl: '', pdfUrl: 'https://example.com/cours-prof.pdf', latexUrl: 'https://example.com/cours-prof.tex' }),
      makeResource({ id: 'r-ardoise', title: 'Ardoise', category: 'ardoise', audience: 'tous', fileUrl: '', pdfUrl: 'https://example.com/ardoise.pdf' }),
      makeResource({ id: 'r-ancien', title: 'Ancienne fiche', courseId: 'course-1' }),
    ]);

    renderCoursePage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Documents de la leçon' })).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: 'Cours : télécharger en PDF' })).toHaveAttribute('href', 'https://example.com/cours-eleve.pdf');
    expect(screen.getByRole('link', { name: 'Cours : télécharger en Word' })).toHaveAttribute('href', 'https://example.com/cours-eleve.docx');
    expect(screen.queryByRole('link', { name: 'Cours : télécharger en LaTeX' })).not.toBeInTheDocument();

    const commonLink = screen.getByRole('link', { name: 'Exercices type ardoise : télécharger en PDF' });
    const commonRow = commonLink.closest('li')!;
    expect(commonRow).toHaveAttribute('data-common', 'true');
    expect(within(commonRow).getByText('Élève + Professeur')).toBeInTheDocument();
    expect(screen.getByText('En bleu : documents communs aux élèves et aux professeurs')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cours : télécharger en PDF' }).closest('li')).not.toHaveAttribute('data-common');
    expect(screen.getByText('Ancienne fiche')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /professeur/i }));

    expect(screen.getByRole('link', { name: 'Cours : télécharger en PDF' })).toHaveAttribute('href', 'https://example.com/cours-prof.pdf');
    expect(screen.getByRole('link', { name: 'Cours : télécharger en LaTeX' })).toHaveAttribute('href', 'https://example.com/cours-prof.tex');
    expect(screen.getByRole('link', { name: 'Exercices type ardoise : télécharger en PDF' }).closest('li')).toHaveAttribute('data-common', 'true');
  });

  it('lists the published QCM games of the lesson in « S’entraîner »', async () => {
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'quiz-1', title: 'Révision express', type: 'quiz', fileUrl: '', audience: 'tous', quizJson: QUIZ_JSON }),
      makeResource({ id: 'quiz-draft', title: 'Brouillon', type: 'quiz', fileUrl: '', status: 'draft', quizJson: QUIZ_JSON }),
      makeResource({ id: 'quiz-broken', title: 'Jeu cassé', type: 'quiz', fileUrl: '', quizJson: '{"title": "x"' }),
    ]);
    localStorage.setItem('abadi-maths:quiz-best:quiz-1', JSON.stringify({ score: 1, total: 2 }));

    renderCoursePage();

    const play = await screen.findByRole('link', { name: 'Jouer : Révision express' });
    expect(play).toHaveAttribute('href', '/curriculum/college/1apic/course/course-1/jeu/quiz-1');
    const card = play.closest('li')!;
    expect(within(card).getByText('Réviser le cours')).toBeInTheDocument();
    expect(within(card).getByText('2 questions')).toBeInTheDocument();
    expect(within(card).getByText('Meilleur score : 1/2')).toBeInTheDocument();
    expect(screen.queryByText('Brouillon')).not.toBeInTheDocument();
    expect(screen.queryByText('Jeu cassé')).not.toBeInTheDocument();
    expect(screen.queryByText('Jeux QCM bientôt disponibles.')).not.toBeInTheDocument();
  });
});
