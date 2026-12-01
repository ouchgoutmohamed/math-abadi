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

  it('previews the sujet and the corrigé of a devoir, with the first page as thumbnail', async () => {
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({ id: 'ex-1', title: 'Devoir n°1', fileUrl: drive(SUJET_ID), correctionUrl: drive(CORRIGE_ID) }),
      makeExercise({ id: 'ex-2', title: 'Devoir hors Drive', fileUrl: 'https://example.com/devoir.pdf', correctionUrl: '' }),
    ]);

    renderPage(<ExercisesPage />);
    await screen.findByText('Devoir n°1');

    await expectPreview('Devoir n°1 : aperçu du sujet', 'Devoir n°1', 'Sujet', SUJET_ID);
    await expectPreview('Devoir n°1 : aperçu du corrigé', 'Devoir n°1', 'Corrigé', CORRIGE_ID);

    const card = screen.getByText('Devoir n°1').closest('article')!;
    expect(card.querySelector('img')).toHaveAttribute('src', `https://drive.google.com/thumbnail?id=${SUJET_ID}&sz=w400`);

    // Un lien qui n'est pas sur Google Drive se télécharge directement.
    expect(screen.getByRole('link', { name: 'Devoir hors Drive : télécharger le sujet' })).toHaveAttribute(
      'href',
      'https://example.com/devoir.pdf'
    );
  });

  it('previews national exams and olympiads the same way', async () => {
    services.examService.getExams.mockResolvedValue([
      makeExam({ id: 'bac', title: 'Bac 2025', fileUrl: drive(SUJET_ID), correctionUrl: drive(CORRIGE_ID) }),
      makeExam({ id: 'olymp', title: 'Olympiades 2025', category: 'olympiade', fileUrl: drive(SUJET_ID), correctionUrl: '' }),
    ]);

    const { unmount } = renderPage(<ExamsPage />);
    await screen.findByText('Bac 2025');
    await expectPreview('Bac 2025 : aperçu du sujet', 'Bac 2025', 'Sujet', SUJET_ID);
    await expectPreview('Bac 2025 : aperçu du corrigé', 'Bac 2025', 'Corrigé', CORRIGE_ID);
    unmount();

    renderPage(<ExamsPage category="olympiade" />);
    await screen.findByText('Olympiades 2025');
    await expectPreview('Olympiades 2025 : aperçu du sujet', 'Olympiades 2025', 'Sujet', SUJET_ID);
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

  it('previews the devoirs listed on a lesson page', async () => {
    services.courseService.getCourse.mockResolvedValue(makeCourse({ id: 'course-1', title: 'Arithmétique' }));
    services.cycleService.getCycles.mockResolvedValue([makeCycle()]);
    services.levelService.getLevels.mockResolvedValue([makeLevel()]);
    services.exerciseService.getExercises.mockResolvedValue([
      makeExercise({ id: 'ex-1', title: 'Devoir de la leçon', courseId: 'course-1', fileUrl: drive(SUJET_ID), correctionUrl: drive(CORRIGE_ID) }),
    ]);

    renderPage(
      <Routes>
        <Route path="/curriculum/:cycleId/:levelId/course/:courseId" element={<CoursePage />} />
      </Routes>,
      '/curriculum/college/1apic/course/course-1'
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Autres ressources et devoirs' })).toBeInTheDocument();
    });
    await expectPreview('Devoir de la leçon : aperçu du sujet', 'Devoir de la leçon', 'Sujet', SUJET_ID);
    await expectPreview('Devoir de la leçon : aperçu du corrigé', 'Devoir de la leçon', 'Corrigé', CORRIGE_ID);
  });
});
