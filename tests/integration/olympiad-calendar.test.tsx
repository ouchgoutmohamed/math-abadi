import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import type { CompetitionEvent } from '@/src/admin/types';

const services = vi.hoisted(() => ({ olympiadService: { getEvents: vi.fn() } }));
vi.mock('@/src/lib/firestore', () => ({ olympiadService: services.olympiadService }));

import OlympiadCalendarPage from '@/src/pages/olympiades/OlympiadCalendarPage';
import { NextDeadline } from '@/src/components/olympiades/NextDeadline';

const events: CompetitionEvent[] = [
  { id: 'reg', competition: 'ministere-regional', title: 'Épreuve régionale', levels: ['gamma', 'beta'], registrationEnd: '2027-01-15', examDate: '2027-03-14', location: 'Dans l’établissement', officialUrl: 'https://example.org/reglement', verifiedAt: '2026-12-01', status: 'published' },
  { id: 'imo', competition: 'imo', title: 'IMO', levels: ['elite'], examDate: '2027-07-10', examEndDate: '2027-07-20', status: 'published' },
  { id: 'old', competition: 'pamo', title: 'PAMO', levels: ['elite'], examDate: '2026-04-01', status: 'published' },
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 11, 10));
  services.olympiadService.getEvents.mockResolvedValue(events);
});
afterEach(() => vi.useRealTimers());

function renderWithRouter(element: React.ReactElement) {
  return render(
    <HelmetProvider>
      <MemoryRouter>{element}</MemoryRouter>
    </HelmetProvider>
  );
}

describe('Olympiades — calendrier', () => {
  it('lists upcoming events, then past ones, and filters by level', async () => {
    const user = userEvent.setup();
    renderWithRouter(<OlympiadCalendarPage />);
    const regional = await screen.findByRole('article', { name: 'Olympiades régionales – Épreuve régionale' });
    expect(within(regional).getByText('Inscriptions ouvertes')).toBeInTheDocument();
    expect(within(regional).getByText('14 mars 2027')).toBeInTheDocument();
    expect(within(regional).getByText('jusqu’au 15 janvier 2027')).toBeInTheDocument();
    expect(within(regional).getByText('Dates vérifiées le 1 décembre 2026')).toBeInTheDocument();
    expect(within(regional).getByRole('link', { name: /Site officiel/ })).toHaveAttribute('href', 'https://example.org/reglement');
    expect(within(screen.getByRole('region', { name: 'Passé' })).getByRole('article', { name: 'PAMO – PAMO' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gamma' }));
    expect(screen.getByRole('article', { name: /Épreuve régionale/ })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: /IMO/ })).not.toBeInTheDocument();
  });

  it('shows the next deadline on the olympiad home', async () => {
    renderWithRouter(<NextDeadline />);
    const link = await screen.findByRole('link', { name: /Prochaine échéance/ });
    expect(link).toHaveTextContent('Fin des inscriptions · Olympiades régionales — Épreuve régionale : 15 janvier 2027 (dans 35 jours)');
    expect(link).toHaveAttribute('href', '/olympiades/calendrier');
  });
});
