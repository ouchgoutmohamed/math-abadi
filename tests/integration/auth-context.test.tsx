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
  doc: (_db: unknown, collectionName: string, id: string) => ({ collectionName, id }),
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
  firebaseRuntimeInfo: {
    firestoreDatabaseId: 'ai-studio-db',
  },
}));

import { AuthProvider, useAuth } from '@/src/admin/context/AuthContext';

const missingSnapshot = {
  exists: () => false,
  data: () => undefined,
};

function activeAuthorization() {
  return {
    exists: () => true,
    data: () => ({ email: 'admin@example.com', isActive: true }),
  };
}

function inactiveAuthorization() {
  return {
    exists: () => true,
    data: () => ({ email: 'admin@example.com', isActive: false }),
  };
}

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

function renderWithUser(authUser: unknown) {
  onAuthStateChangedMock.mockImplementation((_auth: unknown, callback: (user: unknown) => void) => {
    void callback(authUser);
    return () => undefined;
  });

  return render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>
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
    setDocMock.mockResolvedValue(undefined);
  });

  it('grants admin when the email authorization is active', async () => {
    getDocFromServerMock.mockResolvedValue(activeAuthorization());

    renderWithUser(
      makeAuthUser({ uid: 'admin-1', email: 'admin@example.com', displayName: 'Admin' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });
    expect(screen.getByTestId('is-admin')).toHaveTextContent('true');

    // La decision d'acces est prise sur adminAuthorizations, pas sur users/{uid}.
    expect(getDocFromServerMock).toHaveBeenCalledWith({
      collectionName: 'adminAuthorizations',
      id: 'admin@example.com',
    });

    // Le profil users/{uid} n'est qu'un miroir d'affichage.
    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'users', id: 'admin-1' },
      expect.objectContaining({ uid: 'admin-1', role: 'admin' }),
      { merge: true }
    );
  });

  it('grants admin from a custom claim without any Firestore read', async () => {
    const authUser = makeAuthUser({
      uid: 'claim-admin',
      email: 'claim@example.com',
      displayName: 'Claim Admin',
    });
    authUser.getIdTokenResult = vi.fn().mockResolvedValue({ claims: { admin: true } });

    renderWithUser(authUser);

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    expect(getDocFromServerMock).not.toHaveBeenCalled();
  });

  /**
   * REGRESSION C-01 : le coeur du correctif.
   *
   * Avant, un profil `users/{uid}` portant `role: 'admin'` suffisait a accorder l'acces,
   * ce qui rendait la revocation de l'autorisation email totalement inoperante.
   */
  it('C-01: ignores users/{uid}.role entirely when no email authorization exists', async () => {
    getDocFromServerMock.mockImplementation(async (reference: { collectionName: string }) => {
      if (reference.collectionName === 'users') {
        return { exists: () => true, data: () => ({ role: 'admin' }) };
      }

      return missingSnapshot;
    });

    renderWithUser(
      makeAuthUser({ uid: 'stale-admin', email: 'stale@example.com', displayName: 'Ancien admin' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });
    expect(screen.getByTestId('is-admin')).toHaveTextContent('false');

    // Le miroir est remis a jour pour ne pas laisser un badge "Administrateur" fantome.
    expect(setDocMock).toHaveBeenCalledWith(
      { collectionName: 'users', id: 'stale-admin' },
      expect.objectContaining({ role: 'user' }),
      { merge: true }
    );
  });

  it('C-01: an inactive authorization does not grant admin', async () => {
    getDocFromServerMock.mockResolvedValue(inactiveAuthorization());

    renderWithUser(
      makeAuthUser({ uid: 'disabled-1', email: 'admin@example.com', displayName: 'Desactive' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });
  });

  it('fails closed to the user role when the authorization cannot be read', async () => {
    getDocFromServerMock.mockRejectedValue(new Error('permission-denied'));
    getDocMock.mockRejectedValue(new Error('permission-denied'));

    renderWithUser(
      makeAuthUser({ uid: 'broken-1', email: 'broken@example.com', displayName: 'Erreur' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('user');
    });
    expect(screen.getByTestId('is-admin')).toHaveTextContent('false');
  });

  it('normalizes the email before looking up the authorization', async () => {
    getDocFromServerMock.mockResolvedValue(activeAuthorization());

    renderWithUser(
      makeAuthUser({ uid: 'mixed-case', email: '  Admin@Example.COM ', displayName: 'Casse' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('role')).toHaveTextContent('admin');
    });

    expect(getDocFromServerMock).toHaveBeenCalledWith({
      collectionName: 'adminAuthorizations',
      id: 'admin@example.com',
    });
  });

  it('exposes an anonymous state when no user is signed in', async () => {
    renderWithUser(null);

    await waitFor(() => {
      expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false');
    });
    expect(screen.getByTestId('role')).toHaveTextContent('none');
    expect(setDocMock).not.toHaveBeenCalled();
  });

  it('falls back to a redirect when the popup is blocked', async () => {
    signInWithPopupMock.mockRejectedValue({ code: 'auth/popup-blocked' });
    signInWithRedirectMock.mockResolvedValue(undefined);

    renderWithUser(null);

    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(signInWithRedirectMock).toHaveBeenCalled();
    });
  });

  it('signs the user out', async () => {
    signOutMock.mockResolvedValue(undefined);

    renderWithUser(null);

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    await waitFor(() => {
      expect(signOutMock).toHaveBeenCalled();
    });
  });
});
