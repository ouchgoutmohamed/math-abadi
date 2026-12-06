import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { makeCourse, makeExercise } from '@/src/test/fixtures';
import type { DevoirDocument } from '@/src/admin/types';

const services = vi.hoisted(() => ({
  exerciseService: { getExercise: vi.fn() },
  courseService: { getCourse: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  exerciseService: services.exerciseService,
  courseService: services.courseService,
}));

import DevoirPage from '@/src/pages/DevoirPage';

const drive = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
const preview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

const DOCUMENTS: DevoirDocument[] = [
  { kind: 'surveille', version: 2, part: 'enonce', pdfUrl: drive('ds2EnoncePdf0000000'), wordUrl: '', latexUrl: '' },
  { kind: 'surveille', version: 1, part: 'corrige', pdfUrl: drive('ds1CorrigePdf000000') },
  { kind: 'surveille', version: 1, part: 'enonce', pdfUrl: drive('ds1EnoncePdf0000000'), wordUrl: drive('ds1EnonceWord000000'), latexUrl: 'https://example.com/ds1.tex' },
  { kind: 'maison', version: 1, part: 'enonce', pdfUrl: drive('dmEnoncePdf00000000') },
  { kind: 'maison', version: 1, part: 'corrige', pdfUrl: drive('dmCorrigePdf0000000') },
];

function renderDevoir(id = 'devoir-1') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/exercises/${id}`]}>
        <Routes>
          <Route path="/exercises/:exerciseId" element={<DevoirPage />} />
          {/* Ancienne adresse : la page passe à l'adresse lisible du devoir. */}
          <Route path="/:sectionSlug/devoirs/:devoirSlug" element={<DevoirPage exerciseId={id} />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('DevoirPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.courseService.getCourse.mockResolvedValue(
      makeCourse({ id: 'course-1', title: 'Étude des fonctions', cycleId: 'lycee', levelId: '2bac' })
    );
  });

  it('shows every version of the devoir with its énoncé and corrigé in PDF, Word and LaTeX', async () => {
    services.exerciseService.getExercise.mockResolvedValue(
      makeExercise({
        id: 'devoir-1',
        title: 'Devoir n°1 – Semestre 1',
        cycleId: 'lycee',
        levelId: '2bac',
        filiereIds: ['sm'],
        courseId: 'course-1',
        documents: DOCUMENTS,
      })
    );

    renderDevoir();

    expect(await screen.findByRole('heading', { level: 1, name: 'Devoir n°1 – Semestre 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Documents du devoir' })).toBeInTheDocument();

    // Devoir maison d'abord, puis les versions du devoir surveillé dans l'ordre.
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Devoir maison',
      'Devoir surveillé – Version 1',
      'Devoir surveillé – Version 2',
    ]);

    const version1 = screen.getByRole('listitem', { name: 'Devoir surveillé – Version 1' });
    expect(within(version1).getByRole('button', { name: 'Devoir surveillé – Version 1 – Énoncé : aperçu en PDF' })).toBeInTheDocument();
    expect(within(version1).getByRole('button', { name: 'Devoir surveillé – Version 1 – Énoncé : aperçu en Word' })).toBeInTheDocument();
    expect(within(version1).getByRole('link', { name: 'Devoir surveillé – Version 1 – Énoncé : télécharger en LaTeX' })).toHaveAttribute(
      'href',
      'https://example.com/ds1.tex'
    );
    expect(within(version1).getByRole('button', { name: 'Devoir surveillé – Version 1 – Corrigé : aperçu en PDF' })).toBeInTheDocument();

    // La version 2 n'a pas encore de corrigé.
    const version2 = screen.getByRole('listitem', { name: 'Devoir surveillé – Version 2' });
    expect(within(version2).getByText('Bientôt disponible')).toBeInTheDocument();

    // Aperçu dans la fenêtre du site, avec « Télécharger » et « Fermer ».
    await userEvent.click(within(version1).getByRole('button', { name: 'Devoir surveillé – Version 1 – Corrigé : aperçu en PDF' }));
    const dialog = screen.getByRole('dialog', { name: 'Devoir surveillé – Version 1 – Corrigé' });
    expect(within(dialog).getByTitle('Aperçu : Devoir surveillé – Version 1 – Corrigé (PDF)')).toHaveAttribute(
      'src',
      preview('ds1CorrigePdf000000')
    );
    expect(within(dialog).getByRole('link', { name: /Télécharger/ })).toHaveAttribute('href', drive('ds1CorrigePdf000000'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }));

    expect(screen.getByRole('link', { name: /Tous les devoirs/ })).toHaveAttribute('href', '/exercises?cycle=lycee&niveau=2bac');
    expect(await screen.findByRole('link', { name: /Leçon associée : Étude des fonctions/ })).toHaveAttribute(
      'href',
      '/2eme-bac/etude-des-fonctions'
    );
  });

  it('turns an older devoir (one sujet, one corrigé) into one version', async () => {
    services.exerciseService.getExercise.mockResolvedValue(
      makeExercise({
        id: 'devoir-1',
        title: 'Devoir maison n°2 – Semestre 1',
        fileUrl: drive('oldSujetPdf00000000'),
        correctionUrl: drive('oldCorrigePdf000000'),
      })
    );

    renderDevoir();

    const row = await screen.findByRole('listitem', { name: 'Devoir maison' });
    expect(within(row).getByRole('button', { name: 'Devoir maison – Énoncé : aperçu en PDF' })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Devoir maison – Corrigé : aperçu en PDF' })).toBeInTheDocument();
  });

  it('says the devoir is not available when it is a draft', async () => {
    services.exerciseService.getExercise.mockResolvedValue(makeExercise({ id: 'devoir-1', status: 'draft' }));

    renderDevoir();

    expect(await screen.findByText(/Ce devoir est introuvable/)).toBeInTheDocument();
  });
});
