import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { renderWithRouter } from '@/src/test/render';

const useAuthMock = vi.fn();
const navigateMock = vi.fn();

vi.mock('@/src/admin/context/AuthContext', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '@/src/admin/components/AdminStates';
import { Sidebar } from '@/src/admin/components/Sidebar';
import { Topbar } from '@/src/admin/components/Topbar';

describe('admin shell components', () => {
  beforeEach(() => {
    useAuthMock.mockReset();
    navigateMock.mockReset();
  });

  it('renders loading, error and empty states with the expected affordances', async () => {
    const onRetry = vi.fn();
    const { container } = render(
      <>
        <AdminLoadingState message="Chargement..." />
        <AdminErrorState message="Erreur..." onRetry={onRetry} />
        <AdminEmptyState message="Aucun contenu." />
      </>
    );

    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    expect(screen.getByText('Erreur...')).toBeInTheDocument();
    expect(screen.getByText('Aucun contenu.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders active sidebar links and handles logout', async () => {
    const logout = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    useAuthMock.mockReturnValue({ logout });

    render(
      <MemoryRouter initialEntries={['/admin/courses']}>
        <Sidebar isOpen onClose={onClose} />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Cours' })).toHaveClass('bg-surface');
    expect(screen.queryByRole('link', { name: /chapitres/i })).not.toBeInTheDocument();
    // « Matières » est remplacée par les Olympiades ; ordre identique au menu public.
    expect(screen.queryByRole('link', { name: /matières/i })).not.toBeInTheDocument();
    const labels = screen.getAllByRole('link').map((link) => link.textContent?.trim());
    expect(labels.slice(2, 12)).toEqual([
      'Cours',
      'Devoirs',
      'Olympiades',
      'Exercices olympiques',
      'Tests blancs',
      'Calendrier',
      'Annales olympiades',
      'Ressources',
      'Examens nationaux',
      'Préparation au concours',
    ]);

    await userEvent.click(screen.getByRole('button', { name: /déconnexion/i }));

    expect(logout).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith('/admin/login');
  });

  it('shows the connected admin identity in the topbar', () => {
    useAuthMock.mockReturnValue({
      user: {
        displayName: 'Mohamed Ouchgout',
        email: 'admin.qa@example.com',
      },
      role: 'admin',
    });

    const onToggleSidebar = vi.fn();
    renderWithRouter(<Topbar onToggleSidebar={onToggleSidebar} />);

    expect(screen.getByText('Mohamed Ouchgout')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();
  });
});
