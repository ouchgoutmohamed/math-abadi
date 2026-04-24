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
  getDocFromServerMock,
  setDocMock,
} = vi.hoisted(() => ({
  onAuthStateChangedMock: vi.fn(),
  signInWithPopupMock: vi.fn(),
  signInWithRedirectMock: vi.fn(),
  signOutMock: vi.fn(),
  getDocMock: vi.fn(),
  getDocFromServerMock: vi.fn(),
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
  getDocFromServer: getDocFromServerMock,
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

const missingSnapshot = {
  exists: () => false,
  data: () => undefined,
};

interface MockAuthUser {
  uid: string;
  email: string;
  displayName: string;
  getIdTokenResult?: ReturnType<typeof vi.fn>;
}

function makeAuthUser(overrides: MockAuthUser) {
  return {
    getIdTokenResult: vi.fn().mockResolvedValue({ claims: {} }),
    ...overrides,
  };
}

function AuthProbe() {
  const { user, role, isAdmin, isAuthenticated, login, logout, refreshAccess } = useAuth();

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
      <button type="button" onClick={() => void refreshAccess()}>
        Refresh access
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
    getDocFromServerMock.mockReset();
    setDocMock.mockReset();
    getDocMock.mockResolvedValue(missingSnapshot);
    getDocFromServerMock.mockResolvedValue(missingSnapshot);
  });

  it('resolves admin role from the active database and updates the profile metadata', async () => {
    const authUser = makeAuthUser({
      uid: 'admin-user-1',
      email: 'admin.qa@example.com',
      displayName: 'Admin QA',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock.mockResolvedValueOnce({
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
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
    });
  });

  it('syncs an admin profile from the default database when the active database has no user document yet', async () => {
    const authUser = makeAuthUser({
      uid: 'user-2',
      email: 'editor@example.com',
      displayName: 'Editor',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock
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

    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'admin',
    });
  });

  it('creates a standard user profile when an authenticated user has no Firestore document yet', async () => {
    const authUser = makeAuthUser({
      uid: 'user-3',
      email: 'student@example.com',
      displayName: 'Student',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock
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
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
  });

  it('syncs a standard user profile from the default database when needed', async () => {
    const authUser = makeAuthUser({
      uid: 'user-4',
      email: 'viewer@example.com',
      displayName: 'Viewer',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock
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
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'user',
    });
  });

  it('accepts admin access from Firebase custom claims', async () => {
    const authUser = makeAuthUser({
      uid: 'claim-admin-1',
      email: 'claim.admin@example.com',
      displayName: 'Claim Admin',
      getIdTokenResult: vi.fn().mockResolvedValue({ claims: { admin: true } }),
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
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
    expect(getDocFromServerMock).not.toHaveBeenCalled();
    expect(setDocMock).toHaveBeenCalledTimes(1);
  });

  it('promotes a user automatically when the email is pre-authorized', async () => {
    const authUser = makeAuthUser({
      uid: 'email-admin-1',
      email: 'authorized.admin@example.com',
      displayName: 'Authorized Admin',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock
      .mockResolvedValueOnce(missingSnapshot)
      .mockResolvedValueOnce(missingSnapshot)
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ email: authUser.email, isActive: true }),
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
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'admin',
    });
  });

  it('keeps admin promotion non-blocking when the legacy default database does not exist', async () => {
    const authUser = makeAuthUser({
      uid: 'email-admin-2',
      email: 'legacy-missing@example.com',
      displayName: 'Legacy Missing',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    const missingDefaultDbError = new Error("Project 'demo-project' or database '(default)' does not exist.");

    getDocFromServerMock
      .mockResolvedValueOnce(missingSnapshot)
      .mockRejectedValueOnce(missingDefaultDbError)
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ email: authUser.email, isActive: true }),
      });
    getDocMock.mockRejectedValueOnce(missingDefaultDbError);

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
    expect(setDocMock.mock.calls[0]?.[1]).toMatchObject({
      uid: authUser.uid,
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'admin',
    });
  });

  it('can re-check Firestore access after a user is promoted to admin', async () => {
    const authUser = makeAuthUser({
      uid: 'user-5',
      email: 'promoted@example.com',
      displayName: 'Promoted User',
    });

    onAuthStateChangedMock.mockImplementation((_auth, callback) => {
      void callback(authUser);
      return () => undefined;
    });

    getDocFromServerMock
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
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });

    getDocFromServerMock.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ role: 'admin' }),
    });

    await userEvent.click(screen.getByRole('button', { name: 'Refresh access' }));

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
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
