import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeCourse } from '@/src/test/fixtures';

const { courseServiceMock, examServiceMock, exerciseServiceMock, resourceServiceMock } = vi.hoisted(() => ({
  courseServiceMock: { getCourses: vi.fn(), deleteCourse: vi.fn() },
  examServiceMock: { getExams: vi.fn(), deleteExam: vi.fn() },
  exerciseServiceMock: { getExercises: vi.fn(), deleteExercise: vi.fn() },
  resourceServiceMock: { getResources: vi.fn(), deleteResource: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: courseServiceMock,
  examService: examServiceMock,
  exerciseService: exerciseServiceMock,
  resourceService: resourceServiceMock,
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: { firestoreDatabaseId: '(default)' },
}));

import CourseList from '@/src/admin/pages/Courses/CourseList';
import ExamList from '@/src/admin/pages/Exams/ExamList';
import ExerciseList from '@/src/admin/pages/Exercises/ExerciseList';

const renderPage = (page: React.ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>);

describe('Filtres des listes admin', () => {
  beforeEach(() => {
    sessionStorage.clear();
    courseServiceMock.getCourses.mockReset();
    examServiceMock.getExams.mockReset();
    exerciseServiceMock.getExercises.mockReset();
  });

  it('filtre les cours par cycle, niveau puis filière', async () => {
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'c1', title: 'Fractions', cycleId: 'college', levelId: '1apic', filiereIds: [] }),
      makeCourse({ id: 'c2', title: 'Limites SM', cycleId: 'lycee', levelId: '2bac', filiereIds: ['sm'] }),
      makeCourse({ id: 'c3', title: 'Limites ECO', cycleId: 'lycee', levelId: '2bac', filiereIds: ['eco'] }),
    ]);
    const user = userEvent.setup();
    renderPage(<CourseList />);

    await waitFor(() => expect(screen.getByText('Fractions')).toBeInTheDocument());

    await user.selectOptions(screen.getByLabelText('Cycle'), 'lycee');
    expect(screen.queryByText('Fractions')).not.toBeInTheDocument();
    expect(screen.getByText('Limites SM')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Niveau'), '2bac');
    await user.selectOptions(screen.getByLabelText('Filière'), 'sm');
    expect(screen.getByText('Limites SM')).toBeInTheDocument();
    expect(screen.queryByText('Limites ECO')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Effacer les filtres/ }));
    expect(screen.getByText('Fractions')).toBeInTheDocument();
    expect(screen.getByText('Limites ECO')).toBeInTheDocument();
  });

  it('filtre les devoirs avec le niveau de leur cours quand ils n’en ont pas', async () => {
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'c1', title: 'Cours collège', cycleId: 'college', levelId: '3apic' }),
    ]);
    exerciseServiceMock.getExercises.mockResolvedValue([
      { id: 'e1', title: 'Devoir lié au cours', description: '', status: 'published', courseId: 'c1', difficulty: 'Débutant', count: 2, level: '' },
      { id: 'e2', title: 'Devoir tronc commun', description: '', status: 'published', cycleId: 'lycee', levelId: 'tc', difficulty: 'Débutant', count: 1, level: '' },
    ]);
    const user = userEvent.setup();
    renderPage(<ExerciseList />);

    await waitFor(() => expect(screen.getByText('Devoir lié au cours')).toBeInTheDocument());
    await user.selectOptions(screen.getByLabelText('Niveau'), '3apic');
    expect(screen.getByText('Devoir lié au cours')).toBeInTheDocument();
    expect(screen.queryByText('Devoir tronc commun')).not.toBeInTheDocument();
  });

  it('filtre les examens nationaux par filière du 2ème Bac et par session', async () => {
    const exam = (id: string, title: string, filiereIds: string[], session: string) => ({
      id, title, description: '', status: 'published', cycleId: 'lycee', levelId: '2bac',
      filiereIds, year: 2024, session, subject: 'Maths', category: 'national',
    });
    examServiceMock.getExams.mockResolvedValue([
      exam('x1', 'National SM normale', ['sm'], 'normale'),
      exam('x2', 'National SM rattrapage', ['sm'], 'rattrapage'),
      exam('x3', 'National PC SVT normale', ['sp'], 'normale'),
      exam('x4', 'National ECO normale', ['eco'], 'normale'),
    ]);
    const user = userEvent.setup();
    renderPage(<ExamList category="national" />);

    await waitFor(() => expect(screen.getByText('National ECO normale')).toBeInTheDocument());

    const filiereSelect = screen.getByLabelText('Filière (2ème Bac)');
    expect(filiereSelect).toHaveTextContent('SM');
    expect(filiereSelect).toHaveTextContent('PC/SVT');
    expect(filiereSelect).toHaveTextContent('ÉCO');

    await user.selectOptions(filiereSelect, 'sm');
    await user.selectOptions(screen.getByLabelText('Session'), 'rattrapage');
    expect(screen.getByText('National SM rattrapage')).toBeInTheDocument();
    expect(screen.queryByText('National SM normale')).not.toBeInTheDocument();
    expect(screen.queryByText('National PC SVT normale')).not.toBeInTheDocument();
    expect(screen.queryByText('National ECO normale')).not.toBeInTheDocument();
  });
});
