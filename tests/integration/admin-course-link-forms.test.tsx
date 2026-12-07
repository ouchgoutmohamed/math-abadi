import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeCourse } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  courseService: {
    getCourses: vi.fn(),
  },
  resourceService: {
    getResource: vi.fn(),
    saveResource: vi.fn(),
  },
  exerciseService: {
    getExercise: vi.fn(),
    saveExercise: vi.fn(),
  },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: services.courseService,
  resourceService: services.resourceService,
  exerciseService: services.exerciseService,
  olympiadService: { getThemes: async () => [] },
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import ResourceForm from '@/src/admin/pages/Resources/ResourceForm';
import ExerciseForm from '@/src/admin/pages/Exercises/ExerciseForm';

async function pasteInto(field: HTMLElement, text: string) {
  await userEvent.click(field);
  await userEvent.paste(text);
}

describe('Admin course-linked forms integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.courseService.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Cours fonctions', cycleId: 'college', levelId: '1apic' }),
    ]);
    services.resourceService.saveResource.mockResolvedValue('resource-1');
    services.exerciseService.saveExercise.mockResolvedValue('exercise-1');
  });

  it('ResourceForm selects a course and saves course metadata without chapter selection', async () => {
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    expect(screen.queryByText('Chapitre')).not.toBeInTheDocument();

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Fiche ressource');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    const resourceCourseSelect = screen.getByRole('option', { name: 'Cours fonctions' }).closest('select');
    expect(resourceCourseSelect).toBeTruthy();
    await userEvent.selectOptions(resourceCourseSelect!, 'course-1');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Fiche ressource',
          cycleId: 'college',
          levelId: '1apic',
          courseId: 'course-1',
          chapterId: '',
        })
      );
    });
  });

  it('ResourceForm saves the lesson document category, version and links', async () => {
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Cours version élève');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByRole('option', { name: 'Cours fonctions' }).closest('select')!, 'course-1');
    await userEvent.selectOptions(screen.getByLabelText('Catégorie'), 'cours');
    await userEvent.selectOptions(screen.getByLabelText('Version'), 'eleve');
    await userEvent.type(screen.getByLabelText('Lien PDF'), 'https://example.com/cours.pdf');
    await userEvent.type(screen.getByLabelText('Lien LaTeX'), 'https://example.com/cours.tex');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          category: 'cours',
          audience: 'eleve',
          pdfUrl: 'https://example.com/cours.pdf',
          wordUrl: '',
          latexUrl: 'https://example.com/cours.tex',
        })
      );
    });
  });

  it('ResourceForm checks the QCM game JSON, shows a preview and saves it as a common resource', async () => {
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[0], 'quiz');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByRole('option', { name: 'Cours fonctions' }).closest('select')!, 'course-1');

    expect(screen.queryByLabelText('Catégorie')).not.toBeInTheDocument();
    const jsonField = screen.getByLabelText('Données du jeu (JSON)');

    await userEvent.click(jsonField);
    await userEvent.paste('{"title": "Révision", "mode": "revision", "questions": [{"type": "qcm4", "question": "Q ?", "choices": ["a", "b"]}]}');
    expect(screen.getByRole('alert')).toHaveTextContent('« choices » doit contenir exactement 4 réponses');

    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));
    expect(services.resourceService.saveResource).not.toHaveBeenCalled();
    expect(screen.getByText(/Le jeu QCM n’est pas valide/)).toBeInTheDocument();

    const validJson = JSON.stringify({
      title: 'Révision',
      mode: 'revision',
      questions: [
        { type: 'qcm4', question: 'Q1 ?', choices: ['a', 'b', 'c', 'd'] },
        { type: 'vrai_faux', question: 'Q2', answer: true },
      ],
    });
    await userEvent.clear(jsonField);
    await userEvent.click(jsonField);
    await userEvent.paste(validJson);
    expect(screen.getByRole('status')).toHaveTextContent('Révision · 2 questions (1 QCM à 4 choix, 1 vrai/faux) · Réviser le cours');

    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          type: 'quiz',
          title: 'Révision',
          quizJson: validJson,
          audience: 'tous',
          category: '',
          courseId: 'course-1',
          pdfUrl: '',
        })
      );
    });
  });

  it('ResourceForm gives the QCM prompt for the chosen lesson and takes one game per resource', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ResourceForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter une ressource')).toBeInTheDocument());

    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[0], 'quiz');

    const promptField = screen.getByLabelText('Prompt pour créer les jeux QCM') as HTMLTextAreaElement;
    expect(promptField.value).toContain('Leçon : [LEÇON] — Niveau : [NIVEAU] — 30 questions par jeu.');

    await user.selectOptions(selects[1], 'college');
    await user.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    await user.selectOptions(screen.getByRole('option', { name: 'Cours fonctions' }).closest('select')!, 'course-1');
    await user.selectOptions(screen.getByLabelText('Questions par jeu'), '25');

    expect(promptField.value).toContain('Leçon : Cours fonctions — Niveau : 1ère année collège — 25 questions par jeu.');
    expect(promptField.value).toContain('{"title": "Cours fonctions — S\'exercer", "mode": "exercices"');

    await user.click(screen.getByRole('button', { name: 'Copier le prompt' }));
    expect(screen.getByRole('button', { name: 'Prompt copié' })).toBeInTheDocument();
    await expect(navigator.clipboard.readText()).resolves.toBe(promptField.value);

    const game = (title: string, mode: string) =>
      JSON.stringify({ title, mode, questions: [{ type: 'vrai_faux', question: 'Q', answer: true }] }, null, 2);
    const revision = game('Cours fonctions — Réviser le cours', 'revision');
    const jsonField = screen.getByLabelText('Données du jeu (JSON)');

    await user.click(jsonField);
    await user.paste(`\`\`\`json\n${revision}\n\`\`\`\n\n\`\`\`json\n${game("Cours fonctions — S'exercer", 'exercices')}\n\`\`\``);
    expect(screen.getByRole('alert')).toHaveTextContent('Tu as collé 2 jeux à la fois');
    expect(screen.getByRole('alert')).toHaveTextContent('crée une autre ressource « Jeu QCM »');

    await user.clear(jsonField);
    await user.paste(`\`\`\`json\n${revision}\n\`\`\``);
    expect(screen.getByRole('status')).toHaveTextContent('Cours fonctions — Réviser le cours · 1 question (1 vrai/faux)');

    await user.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.resourceService.saveResource).toHaveBeenCalledWith(
        null,
        expect.objectContaining({ title: 'Cours fonctions — Réviser le cours', quizJson: revision })
      );
    });
  });

  it('ExerciseForm selects a course and saves course metadata without chapter selection', async () => {
    render(
      <MemoryRouter>
        <ExerciseForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter un devoir')).toBeInTheDocument());

    expect(screen.queryByText('Chapitre')).not.toBeInTheDocument();

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Devoir fonctions');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    const exerciseCourseSelect = screen.getByRole('option', { name: 'Cours fonctions' }).closest('select');
    expect(exerciseCourseSelect).toBeTruthy();
    await userEvent.selectOptions(exerciseCourseSelect!, 'course-1');
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.exerciseService.saveExercise).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Devoir fonctions',
          cycleId: 'college',
          levelId: '1apic',
          courseId: 'course-1',
          chapterId: '',
        })
      );
    });
  });

  it('ExerciseForm saves the devoir versions with their énoncé, corrigé and formats', async () => {
    render(
      <MemoryRouter>
        <ExerciseForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter un devoir')).toBeInTheDocument());

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Devoir n°1 – Semestre 1');
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'college');
    await userEvent.selectOptions(selects[2], '1apic');
    await waitFor(() => expect(screen.getByText('Cours fonctions')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByRole('option', { name: 'Cours fonctions' }).closest('select')!, 'course-1');

    // Une version = un énoncé + un corrigé.
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter une version (énoncé + corrigé)' }));
    expect(screen.getByLabelText('Document 1 : partie')).toHaveValue('enonce');
    expect(screen.getByLabelText('Document 2 : partie')).toHaveValue('corrige');
    await pasteInto(screen.getByLabelText('Document 1 : lien PDF'), 'https://example.com/ds1.pdf');
    await pasteInto(screen.getByLabelText('Document 1 : lien LaTeX'), 'https://example.com/ds1.tex');
    await pasteInto(screen.getByLabelText('Document 2 : lien Word'), 'https://example.com/ds1-corrige.docx');

    // Puis le devoir maison, ajouté comme un document seul.
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter un document' }));
    expect(screen.getByLabelText('Document 3 : type')).toHaveValue('maison');
    await pasteInto(screen.getByLabelText('Document 3 : lien PDF'), 'https://example.com/dm.pdf');

    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.exerciseService.saveExercise).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Devoir n°1 – Semestre 1',
          documents: [
            { kind: 'surveille', version: 1, part: 'enonce', label: '', pdfUrl: 'https://example.com/ds1.pdf', wordUrl: '', latexUrl: 'https://example.com/ds1.tex' },
            { kind: 'surveille', version: 1, part: 'corrige', label: '', pdfUrl: '', wordUrl: 'https://example.com/ds1-corrige.docx', latexUrl: '' },
            { kind: 'maison', version: 1, part: 'enonce', label: '', pdfUrl: 'https://example.com/dm.pdf', wordUrl: '', latexUrl: '' },
          ],
          // Les anciens champs suivent le premier énoncé (devoir maison) et le premier corrigé.
          fileUrl: 'https://example.com/dm.pdf',
          correctionUrl: 'https://example.com/ds1-corrige.docx',
        })
      );
    });
  }, 15000);
});
