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

  it('resolves bootstrap admin users and syncs them across active and default databases', async () => {
    const authUser = {
      uid: 'x0Tik2xfyfd1AzqEF1tmA5j9qNw2',
      email: 'mohummedouchkout@gmail.com',
      displayName: 'mohummed ouchkout',
    };

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocMock
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ role: 'user' }),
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
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    expect(screen.getByTestId('is-admin')).toHaveTextContent('true');
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ role: 'admin' }),
      { merge: true }
    );
  });

  it('syncs role from the default database when the active database has no user document yet', async () => {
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

    expect(setDocMock).not.toHaveBeenCalled();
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
