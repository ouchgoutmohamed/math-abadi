import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { makeCourse, makeCycle, makeExam, makeExercise, makeLevel, makeResource } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  courseService: { getCourse: vi.fn() },
  resourceService: { getResources: vi.fn() },
  exerciseService: { getExercises: vi.fn() },
  examService: { getExams: vi.fn() },
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: services.courseService,
  resourceService: services.resourceService,
  exerciseService: services.exerciseService,
  examService: services.examService,
  cycleService: services.cycleService,
  levelService: services.levelService,
}));

import ExercisesPage from '@/src/pages/ExercisesPage';
import ExamsPage from '@/src/pages/ExamsPage';
import ResourcesPage from '@/src/pages/ResourcesPage';
import CoursePage from '@/src/pages/CoursePage';

const SUJET_ID = '1sujetSujetSujetSujetSujet01';
const CORRIGE_ID = '1corrigeCorrigeCorrigeCorrige';
const drive = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
const previewOf = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

function renderPage(ui: React.ReactElement, path = '/') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={ui} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

/** Ouvre l'aperçu et vérifie la fenêtre : iframe Drive, « Télécharger » (lien habituel) et « Fermer ». */
async function expectPreview(buttonName: string, title: string, subtitle: string, fileId: string) {
  await userEvent.click(screen.getByRole('button', { name: buttonName }));
  const dialog = screen.getByRole('dialog', { name: title });
  expect(within(dialog).getByText(`Aperçu · ${subtitle}`)).toBeInTheDocument();
  expect(within(dialog).getByTitle(`Aperçu : ${title} (${subtitle})`)).toHaveAttribute('src', previewOf(fileId));
  expect(within(dialog).getByRole('link', { name: /Télécharger/ })).toHaveAttribute('href', drive(fileId));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
}

describe('Document previews outside the lesson table', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.resourceService.getResources.mockResolvedValue([]);
    services.exerciseService.getExercises.mockResolvedValue([]);
    services.examService.getExams.mockResolvedValue([]);
    services.cycleService.getCycles.mockResolvedValue([]);
    services.levelService.getLevels.mockResolvedValue([]);
  });

  it('lists each devoir as a card that opens its page, with its versions and the first page', async () => {
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({
        id: 'ex-1',
        title: 'Devoir n°1',
        documents: [
          { kind: 'maison', version: 1, part: 'enonce', pdfUrl: drive(SUJET_ID) },
          { kind: 'surveille', version: 1, part: 'enonce', pdfUrl: drive(SUJET_ID), latexUrl: 'https://example.com/ds1.tex' },
          { kind: 'surveille', version: 2, part: 'enonce', wordUrl: drive(CORRIGE_ID) },
        ],
      }),
    ]);

    renderPage(<ExercisesPage />);

    const link = await screen.findByRole('link', { name: 'Devoir n°1' });
    expect(link).toHaveAttribute('href', '/1ere-annee-college/devoirs/devoir-1');
    const card = link.closest('article')!;
    expect(within(within(card).getByRole('list', { name: 'Contenu du devoir' })).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Devoir maison',
      'Devoir surveillé – Version 1',
      'Devoir surveillé – Version 2',
    ]);
    expect(within(card).getByText(/PDF · Word · LaTeX/)).toBeInTheDocument();
    expect(card.querySelector('img')).toHaveAttribute('src', `https://drive.google.com/thumbnail?id=${SUJET_ID}&sz=w400`);
  });

  it('shows the énoncé, indications and correction of an exam in PDF, Word and LaTeX, with previews', async () => {
    services.examService.getExams.mockResolvedValue([
      makeExam({
        id: 'bac',
        title: 'Bac 2023 SX',
        documents: [
          { part: 'enonce', pdfUrl: drive(SUJET_ID), wordUrl: drive('1enonceWord00000000'), latexUrl: 'https://example.com/enonce.tex' },
          { part: 'indications', pdfUrl: drive('1indicationsPdf0000') },
          { part: 'corrige', pdfUrl: drive(CORRIGE_ID), latexUrl: 'https://example.com/corrige.tex' },
        ],
      }),
      // Ancien examen : sujet et corrigé seulement.
      makeExam({ id: 'olymp', title: 'Olympiades 2025', category: 'olympiade', fileUrl: drive(SUJET_ID), correctionUrl: '' }),
    ]);

    const { unmount } = renderPage(<ExamsPage />);
    await screen.findByText('Bac 2023 SX');
    await expectPreview('Bac 2023 SX – Énoncé : aperçu en PDF', 'Bac 2023 SX – Énoncé', 'PDF', SUJET_ID);
    await expectPreview('Bac 2023 SX – Correction : aperçu en PDF', 'Bac 2023 SX – Correction', 'PDF', CORRIGE_ID);
    expect(screen.getByRole('button', { name: 'Bac 2023 SX – Énoncé : aperçu en Word' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bac 2023 SX – Indications : aperçu en PDF' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bac 2023 SX – Énoncé : télécharger en LaTeX' })).toHaveAttribute('href', 'https://example.com/enonce.tex');
    expect(screen.getByRole('link', { name: 'Bac 2023 SX – Correction : télécharger en LaTeX' })).toHaveAttribute('href', 'https://example.com/corrige.tex');
    unmount();

    renderPage(<ExamsPage category="olympiade" />);
    await screen.findByText('Olympiades 2025');
    await expectPreview('Olympiades 2025 – Énoncé : aperçu en PDF', 'Olympiades 2025 – Énoncé', 'PDF', SUJET_ID);
  });

  it('previews the documents of the Ressources page', async () => {
    services.resourceService.getResources.mockResolvedValue([
      makeResource({ id: 'r1', title: 'Fiche méthode', fileUrl: '', pdfUrl: drive(SUJET_ID) }),
    ]);

    renderPage(<ResourcesPage />);
    await screen.findByText('Fiche méthode');

    await userEvent.click(screen.getByRole('button', { name: 'Fiche méthode : aperçu' }));
    const dialog = screen.getByRole('dialog', { name: 'Fiche méthode' });
    expect(within(dialog).getByTitle('Aperçu : Fiche méthode (Document)')).toHaveAttribute('src', previewOf(SUJET_ID));
  });

  it('links the devoirs listed on a lesson page to their own page', async () => {
    services.courseService.getCourse.mockResolvedValue(makeCourse({ id: 'course-1', title: 'Arithmétique' }));
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({ id: 'ex-1', title: 'Devoir de la leçon', courseId: 'course-1', fileUrl: drive(SUJET_ID), correctionUrl: drive(CORRIGE_ID) }),
    ]);

    renderPage(
      <Routes>
        <Route path="/curriculum/:cycleId/:levelId/course/:courseId" element={<CoursePage />} />
        <Route path="/:sectionSlug/:lessonSlug" element={<CoursePage cycleId="college" levelId="1apic" courseId="course-1" />} />
      </Routes>,
      '/curriculum/college/1apic/course/course-1'
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Autres ressources et devoirs' })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Ouvrir le devoir : Devoir de la leçon' })).toHaveAttribute('href', '/1ere-annee-college/devoirs/devoir-de-la-lecon');
  });
});
