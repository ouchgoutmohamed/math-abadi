import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeChapter, makeCourse, makeLevel } from '@/src/test/fixtures';

const { courseServiceMock, curriculumServiceMock, levelServiceMock } = vi.hoisted(() => ({
  courseServiceMock: {
    getCourses: vi.fn(),
    deleteCourse: vi.fn(),
  },
  curriculumServiceMock: {
    getChapters: vi.fn(),
  },
  levelServiceMock: {
    getLevels: vi.fn(),
  },
}));

vi.mock('@/src/lib/firestore', () => ({
  courseService: courseServiceMock,
  curriculumService: curriculumServiceMock,
  levelService: levelServiceMock,
}));

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import CourseList from '@/src/admin/pages/Courses/CourseList';

describe('CourseList integration', () => {
  beforeEach(() => {
    courseServiceMock.getCourses.mockReset();
    courseServiceMock.deleteCourse.mockReset();
    curriculumServiceMock.getChapters.mockReset();
    levelServiceMock.getLevels.mockReset();
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());
  });

  it('loads admin course data and removes a course after successful deletion', async () => {
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Algèbre', chapterId: 'chapter-1', levelId: '1apic' }),
      makeCourse({ id: 'course-2', title: 'Géométrie', chapterId: 'chapter-2', levelId: '2apic' }),
    ]);
    curriculumServiceMock.getChapters.mockResolvedValue([
      makeChapter({ id: 'chapter-1', title: 'Nombres' }),
      makeChapter({ id: 'chapter-2', title: 'Triangles' }),
    ]);
    levelServiceMock.getLevels.mockResolvedValue([
      makeLevel({ id: '1apic', name: '1ère année Collège' }),
      makeLevel({ id: '2apic', name: '2ème année Collège' }),
    ]);
    courseServiceMock.deleteCourse.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <CourseList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Algèbre')).toBeInTheDocument();
      expect(screen.getByText('Géométrie')).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[buttons.length - 1];
    await userEvent.click(deleteButton);

    await waitFor(() => {
      expect(courseServiceMock.deleteCourse).toHaveBeenCalledWith('course-2');
    });

    expect(screen.queryByText('Géométrie')).not.toBeInTheDocument();
    expect(screen.getByText('Algèbre')).toBeInTheDocument();
  });

  it('shows an admin error state when the initial load fails', async () => {
    courseServiceMock.getCourses.mockRejectedValue(new Error('boom'));
    curriculumServiceMock.getChapters.mockResolvedValue([]);
    levelServiceMock.getLevels.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <CourseList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Impossible de charger les cours.')).toBeInTheDocument();
    });
  });

  it('surfaces a friendly Firebase error when deletion fails', async () => {
    courseServiceMock.getCourses.mockResolvedValue([
      makeCourse({ id: 'course-1', title: 'Algèbre', chapterId: 'chapter-1', levelId: '1apic' }),
    ]);
    curriculumServiceMock.getChapters.mockResolvedValue([makeChapter({ id: 'chapter-1', title: 'Nombres' })]);
    levelServiceMock.getLevels.mockResolvedValue([makeLevel({ id: '1apic', name: '1ère année Collège' })]);
    courseServiceMock.deleteCourse.mockRejectedValue(
      new Error(
        JSON.stringify({
          error: 'Missing or insufficient permissions.',
          operationType: 'delete',
          path: 'courses/course-1',
        })
      )
    );

    render(
      <MemoryRouter>
        <CourseList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Algèbre')).toBeInTheDocument();
    });

    const deleteButton = screen.getAllByRole('button').at(-1);
    expect(deleteButton).toBeTruthy();
    await userEvent.click(deleteButton!);

    await waitFor(() => {
      expect(globalThis.alert).toHaveBeenCalled();
    });

    expect(globalThis.alert).toHaveBeenCalledWith(
      expect.stringContaining('Permissions insuffisantes dans Firebase')
    );
  });
});
