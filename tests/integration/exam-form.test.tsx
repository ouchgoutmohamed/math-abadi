import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const services = vi.hoisted(() => ({
  examService: {
    getExam: vi.fn(),
    saveExam: vi.fn(),
  },
  subjectService: {
    getSubjects: vi.fn(),
  },
}));

vi.mock('@/src/lib/firestore', () => ({
  examService: services.examService,
  subjectService: services.subjectService,
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import ExamForm from '@/src/admin/pages/Exams/ExamForm';

describe('ExamForm integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.examService.saveExam.mockResolvedValue('exam-1');
    services.subjectService.getSubjects.mockResolvedValue([
      {
        id: 'math',
        name: 'Mathématiques',
        description: 'Mathématiques',
        isActive: true,
        order: 1,
      },
    ]);
  });

  it('shows the 1bac filieres as a multi-select list and saves multiple selections', async () => {
    render(
      <MemoryRouter>
        <ExamForm />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Ajouter un examen')).toBeInTheDocument());

    await userEvent.type(screen.getAllByRole('textbox')[0], 'Examen 1 Bac');
    await userEvent.selectOptions(screen.getByDisplayValue('Collège'), 'lycee');
    await waitFor(() => expect(screen.getByDisplayValue('Tronc commun')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByDisplayValue('Tronc commun'), '1bac');

    const filiereList = screen.getByRole('listbox', { name: /filières/i });
    expect(within(filiereList).getByRole('option', { name: 'Sciences Mathématiques' })).toBeInTheDocument();
    expect(within(filiereList).getByRole('option', { name: 'Sciences Expérimentales' })).toBeInTheDocument();
    expect(within(filiereList).getByRole('option', { name: 'Lettres et Sciences Humaines' })).toBeInTheDocument();
    expect(within(filiereList).queryByRole('option', { name: 'Sciences Expérimentales (PC/SVT)' })).not.toBeInTheDocument();

    await userEvent.selectOptions(filiereList, ['sm', 'sc-exp']);
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => {
      expect(services.examService.saveExam).toHaveBeenCalledWith(
        null,
        expect.objectContaining({
          title: 'Examen 1 Bac',
          cycleId: 'lycee',
          levelId: '1bac',
          filiereId: 'sm',
          filiereIds: ['sm', 'sc-exp'],
        })
      );
    });
  });
});
