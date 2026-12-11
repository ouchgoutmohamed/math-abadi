import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { OlympiadMockTest, OlympiadTheme } from '@/src/admin/types';

const services = vi.hoisted(() => ({ olympiadService: { getThemes: vi.fn(), getMockTests: vi.fn() } }));
vi.mock('@/src/lib/firestore', () => ({ olympiadService: services.olympiadService }));

import OlympiadTeachersPage from '@/src/pages/olympiades/OlympiadTeachersPage';
import OlympiadParentsPage from '@/src/pages/olympiades/OlympiadParentsPage';

const tiroirs: OlympiadTheme = {
  id: 'tiroirs', title: 'Principe des tiroirs', levelId: 'beta', domain: 'combinatoire', order: 3, stars: 2, keywords: [], competitions: [], status: 'published',
};
const test1 = { id: 't1', levelId: 'beta', number: 1, title: 'Test blanc Bêta n°1', format: '', durationMin: 150, pointsPerExercise: 7, exercises: [], status: 'published' } as unknown as OlympiadMockTest;

function renderAt(entry: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/olympiades/enseignants" element={<OlympiadTeachersPage />} />
          <Route path="/olympiades/parents" element={<OlympiadParentsPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

beforeEach(() => {
  services.olympiadService.getThemes.mockResolvedValue([tiroirs]);
  services.olympiadService.getMockTests.mockResolvedValue([test1]);
});

describe('Olympiades — espaces Enseignants et Parents', () => {
  it('shows the Bêta plan with links to online themes and mock tests, and switches level', async () => {
    const user = userEvent.setup();
    renderAt('/olympiades/enseignants');
    expect(screen.getByRole('heading', { level: 1, name: /Espace enseignants/ })).toBeInTheDocument();
    const panel = screen.getByRole('tabpanel', { name: 'Plan Bêta' });
    const links = await within(panel).findAllByRole('link', { name: 'Principe des tiroirs' });
    expect(links[0]).toHaveAttribute('href', '/olympiades/beta/combinatoire/principe-des-tiroirs');
    expect(within(panel).getByRole('link', { name: 'Test blanc n°1' })).toHaveAttribute('href', '/olympiades/tests-blancs/beta/1');
    expect(within(panel).getByText('Test blanc n°2')).toBeInTheDocument();
    expect(within(panel).getByText('S30')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Gamma/ }));
    expect(screen.getByRole('tabpanel', { name: 'Plan Gamma' })).toHaveTextContent('Calcul astucieux et priorités opératoires');
    expect(screen.getByRole('table')).toHaveTextContent('Défi de la semaine');
  });

  it('shows the parents FAQ in French, then in Arabic', async () => {
    const user = userEvent.setup();
    renderAt('/olympiades/parents');
    expect(screen.getByRole('heading', { level: 2, name: /C’est quoi, une olympiade/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'العربية' }));
    const heading = screen.getByRole('heading', { level: 2, name: /ما هو أولمبياد الرياضيات/ });
    expect(heading.closest('[dir]')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('link', { name: /من أين أبدأ/ })).toHaveAttribute('href', '/olympiades#par-ou-commencer');
  });
});
