import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const {
  onAuthStateChangedMock,
  signInWithPopupMock,
  signInWithRedirectMock,
  signOutMock,
  getDocMock,
  setDocMock,
} = vi.hoisted(() => ({
  onAuthStateChangedMock: vi.fn(),
  signInWithPopupMock: vi.fn(),
  signInWithRedirectMock: vi.fn(),
  signOutMock: vi.fn(),
  getDocMock: vi.fn(),
  setDocMock: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: class {
    setCustomParameters = vi.fn();
  },
  onAuthStateChanged: onAuthStateChangedMock,
  signInWithPopup: signInWithPopupMock,
  signInWithRedirect: signInWithRedirectMock,
  signOut: signOutMock,
}));

vi.mock('firebase/firestore', () => ({
  doc: (...segments: unknown[]) => ({ segments }),
  getDoc: getDocMock,
  setDoc: setDocMock,
  Timestamp: {
    now: () => ({ toMillis: () => 1710000000000 }),
  },
}));

vi.mock('@/src/lib/firebase', () => ({
  auth: {},
  db: { id: 'active-db' },
  defaultDb: { id: 'default-db' },
  firebaseRuntimeInfo: {
    firestoreDatabaseId: 'ai-studio-db',
  },
}));

vi.mock('@/src/admin/config/access', () => ({
  ALLOW_AUTHENTICATED_ADMIN_TEST_ACCESS: false,
}));

import { AuthProvider, useAuth } from '@/src/admin/context/AuthContext';

function AuthProbe() {
  const { user, role, isAdmin, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      <div data-testid="user-email">{user?.email || 'anonymous'}</div>
      <div data-testid="role">{role || 'none'}</div>
      <div data-testid="is-admin">{String(isAdmin)}</div>
      <div data-testid="is-authenticated">{String(isAuthenticated)}</div>
      <button type="button" onClick={() => void login()}>
        Login
      </button>
      <button type="button" onClick={() => void logout()}>
        Logout
      </button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    onAuthStateChangedMock.mockReset();
    signInWithPopupMock.mockReset();
    signInWithRedirectMock.mockReset();
    signOutMock.mockReset();
    getDocMock.mockReset();
    setDocMock.mockReset();
  });

  it('resolves admin role from the active database and updates the profile metadata', async () => {
    const authUser = {
      uid: 'admin-user-1',
      email: 'admin.qa@example.com',
      displayName: 'Admin QA',
    };

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocMock.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ role: 'admin' }),
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    expect(screen.getByTestId('is-admin')).toHaveTextContent('true');
    expect(setDocMock).toHaveBeenCalledTimes(2);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
    });
    expect(setDocMock.mock.calls[1]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
    });
  });

  it('syncs an admin profile from the default database when the active database has no user document yet', async () => {
    const authUser = {
      uid: 'user-2',
      email: 'editor@example.com',
      displayName: 'Editor',
    };

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocMock
      .mockResolvedValueOnce({
        exists: () => false,
        data: () => undefined,
      })
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ role: 'admin', createdAt: { toMillis: () => 1 } }),
      });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    expect(setDocMock).toHaveBeenCalledTimes(2);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'admin',
    });
    expect(setDocMock.mock.calls[1]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'admin',
    });
  });

  it('creates a standard user profile when an authenticated user has no Firestore document yet', async () => {
    const authUser = {
      uid: 'user-3',
      email: 'student@example.com',
      displayName: 'Student',
    };

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocMock
      .mockResolvedValueOnce({
        exists: () => false,
        data: () => undefined,
      })
      .mockResolvedValueOnce({
        exists: () => false,
        data: () => undefined,
      });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });

    expect(screen.getByTestId('is-admin')).toHaveTextContent('false');
    expect(setDocMock).toHaveBeenCalledTimes(2);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
    expect(setDocMock.mock.calls[1]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
  });

  it('syncs a standard user profile from the default database when needed', async () => {
    const authUser = {
      uid: 'user-4',
      email: 'viewer@example.com',
      displayName: 'Viewer',
    };

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocMock
      .mockResolvedValueOnce({
        exists: () => false,
        data: () => undefined,
      })
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ role: 'user', createdAt: { toMillis: () => 1 } }),
      });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });

    expect(screen.getByTestId('is-admin')).toHaveTextContent('false');
    expect(setDocMock).toHaveBeenCalledTimes(2);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
    expect(setDocMock.mock.calls[1]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
  });

  it('falls back to redirect login when popup is blocked', async () => {
    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(null);
      return () => undefined;
    });
    signInWithPopupMock.mockRejectedValueOnce({ code: 'auth/popup-blocked' });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(signInWithRedirectMock).toHaveBeenCalledTimes(1);
  });

  it('delegates logout to Firebase auth', async () => {
    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(null);
      return () => undefined;
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(signOutMock).toHaveBeenCalledTimes(1);
  });
});
