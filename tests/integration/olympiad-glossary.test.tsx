import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';

const services = vi.hoisted(() => ({
  olympiadService: {
    getThemes: vi.fn().mockResolvedValue([
      { id: 'tiroirs', title: 'Principe des tiroirs', levelId: 'beta', domain: 'combinatoire', order: 3, stars: 2, keywords: [], competitions: [], status: 'published' },
    ]),
  },
}));
vi.mock('@/src/lib/firestore', () => ({ olympiadService: services.olympiadService }));

import OlympiadGlossaryPage from '@/src/pages/olympiades/OlympiadGlossaryPage';

describe('Olympiades — glossaire', () => {
  it('lists the techniques, links online themes and filters by search', async () => {
    const user = userEvent.setup();
    render(
      <HelmetProvider>
        <MemoryRouter>
          <OlympiadGlossaryPage />
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(screen.getByRole('heading', { level: 1, name: /Glossaire/ })).toBeInTheDocument();
    const entry = document.getElementById('principe-des-tiroirs')!;
    expect(within(entry).getByText('مبدأ الأدراج')).toBeInTheDocument();
    expect(await within(entry).findByRole('link', { name: /Principe des tiroirs/ })).toHaveAttribute('href', '/olympiades/beta/combinatoire/principe-des-tiroirs');

    await user.type(screen.getByRole('searchbox', { name: 'Rechercher une technique' }), 'fermat');
    expect(screen.getByText('Petit théorème de Fermat')).toBeInTheDocument();
    expect(screen.queryByText('Homothétie')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Index alphabétique' })).not.toBeInTheDocument();

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText(/Aucune technique ne correspond/)).toBeInTheDocument();
  });
});
