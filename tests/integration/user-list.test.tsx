import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeAdminAuthorization, makeAdminUser } from '@/src/test/fixtures';

const { userServiceMock, useAuthMock } = vi.hoisted(() => ({
  userServiceMock: {
    getUsers: vi.fn(),
    getAdminAuthorizations: vi.fn(),
    updateUserRole: vi.fn(),
    authorizeAdminEmail: vi.fn(),
    revokeAdminEmail: vi.fn(),
  },
  useAuthMock: vi.fn(),
}));

vi.mock('@/src/lib/firestore', () => ({
  userService: userServiceMock,
}));

vi.mock('@/src/admin/context/AuthContext', () => ({
  useAuth: () => useAuthMock(),
}));

import UserList from '@/src/admin/pages/Users/UserList';

describe('UserList integration', () => {
  beforeEach(() => {
    userServiceMock.getUsers.mockReset();
    userServiceMock.getAdminAuthorizations.mockReset();
    userServiceMock.updateUserRole.mockReset();
    userServiceMock.authorizeAdminEmail.mockReset();
    userServiceMock.revokeAdminEmail.mockReset();
    useAuthMock.mockReset();
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());
  });

  it('loads users and promotes a standard user to admin', async () => {
    useAuthMock.mockReturnValue({
      user: {
        uid: 'admin-1',
      },
    });

    userServiceMock.getUsers.mockResolvedValue([
      makeAdminUser({ id: 'admin-1', uid: 'admin-1', email: 'admin@example.com', displayName: 'Admin', role: 'admin' }),
      makeAdminUser({ id: 'user-2', uid: 'user-2', email: 'user@example.com', displayName: 'User', role: 'user' }),
    ]);
    userServiceMock.getAdminAuthorizations.mockResolvedValue([]);
    userServiceMock.updateUserRole.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.getByText('User')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /promouvoir admin/i }));

    await waitFor(() => {
      expect(userServiceMock.updateUserRole).toHaveBeenCalledWith('user-2', 'admin');
    });

    expect(screen.getByText('Le rôle administrateur a été accordé.')).toBeInTheDocument();
  });

  it('prevents the current admin from removing their own access', async () => {
    useAuthMock.mockReturnValue({
      user: {
        uid: 'admin-1',
      },
    });

    userServiceMock.getUsers.mockResolvedValue([
      makeAdminUser({ id: 'admin-1', uid: 'admin-1', email: 'admin@example.com', displayName: 'Admin', role: 'admin' }),
    ]);
    userServiceMock.getAdminAuthorizations.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    const button = await screen.findByRole('button', { name: /retirer admin/i });
    expect(button).toBeDisabled();
  });

  it('authorizes an email for automatic admin access', async () => {
    useAuthMock.mockReturnValue({
      user: {
        uid: 'admin-1',
      },
    });

    userServiceMock.getUsers.mockResolvedValue([
      makeAdminUser({ id: 'admin-1', uid: 'admin-1', email: 'admin@example.com', displayName: 'Admin', role: 'admin' }),
    ]);
    userServiceMock.getAdminAuthorizations.mockResolvedValue([
      makeAdminAuthorization({ email: 'existing-admin@example.com' }),
    ]);
    userServiceMock.authorizeAdminEmail.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    await screen.findByText('existing-admin@example.com');

    await userEvent.type(screen.getByPlaceholderText('admin@example.com'), 'new-admin@example.com');
    await userEvent.click(screen.getByRole('button', { name: /autoriser cet email/i }));

    await waitFor(() => {
      expect(userServiceMock.authorizeAdminEmail).toHaveBeenCalledWith('new-admin@example.com', 'admin-1');
    });

    expect(screen.getByText(/obtiendra automatiquement les droits admin/i)).toBeInTheDocument();
    expect(screen.getByText('new-admin@example.com')).toBeInTheDocument();
  });
});
