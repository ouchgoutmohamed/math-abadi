import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';

const useAuthMock = vi.fn();

vi.mock('@/src/admin/context/AuthContext', () => ({
  useAuth: () => useAuthMock(),
}));

import { ProtectedRoute } from '@/src/admin/components/ProtectedRoute';

describe('ProtectedRoute', () => {
  it('shows a spinner while auth state is loading', () => {
    useAuthMock.mockReturnValue({
      isLoading: true,
      isAuthenticated: false,
      isAdmin: false,
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <ProtectedRoute>
          <div>Admin content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('redirects unauthenticated users to the login page', () => {
    useAuthMock.mockReturnValue({
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
    });

    render(
      <MemoryRouter initialEntries={['/admin/courses']}>
        <Routes>
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute>
                <div>Admin content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects authenticated non-admin users to the login page with no access', () => {
    useAuthMock.mockReturnValue({
      isLoading: false,
      isAuthenticated: true,
      isAdmin: false,
    });

    render(
      <MemoryRouter initialEntries={['/admin/settings']}>
        <Routes>
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute>
                <div>Settings</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders admin content for authenticated admins', () => {
    useAuthMock.mockReturnValue({
      isLoading: false,
      isAuthenticated: true,
      isAdmin: true,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Admin content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin content')).toBeInTheDocument();
  });
});
