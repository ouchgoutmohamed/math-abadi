import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeAdminUser } from '@/src/test/fixtures';

const { userServiceMock, useAuthMock } = vi.hoisted(() => ({
  userServiceMock: {
    getUsers: vi.fn(),
    updateUserRole: vi.fn(),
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
    userServiceMock.updateUserRole.mockReset();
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

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    const button = await screen.findByRole('button', { name: /retirer admin/i });
    expect(button).toBeDisabled();
  });
});
