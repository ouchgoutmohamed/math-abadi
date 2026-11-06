import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, getDocFromServer, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

interface AuthContextType {
  user: User | null;
  role: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refreshAccess: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function hasAdminClaim(claims: Record<string, unknown>) {
  return claims.admin === true || claims.role === 'admin';
}

function normalizeEmailAddress(value: string | null | undefined) {
  return value?.trim().toLowerCase() || '';
}

async function getDocumentSnapshot(collectionName: string, id: string) {
  const reference = doc(db, collectionName, id);

  try {
    return await getDocFromServer(reference);
  } catch (error) {
    console.warn(`Error reading ${collectionName}/${id} from server, falling back to cached snapshot:`, error);
    return getDoc(reference);
  }
}

/**
 * SECURITE (audit C-01) : source de verite UNIQUE du role administrateur.
 *
 * Auparavant le role pouvait provenir de deux endroits independants
 * (`users/{uid}.role` et `adminAuthorizations/{email}`), ce qui rendait la revocation
 * inoperante : retirer le role laissait l'autorisation email en place (re-promotion
 * automatique a la reconnexion), et retirer l'autorisation email laissait
 * `users/{uid}.role === 'admin'` en place (acces conserve indefiniment).
 *
 * Desormais seul `adminAuthorizations/{email}.isActive === true` fait autorite.
 * Supprimer ce document revoque l'acces immediatement et integralement.
 */
async function hasEmailAdminAuthorization(email: string) {
  if (!email) {
    return false;
  }

  const authorizationDoc = await getDocumentSnapshot('adminAuthorizations', email);
  return authorizationDoc.exists() && authorizationDoc.data()?.isActive === true;
}

/**
 * `users/{uid}` n'est plus qu'un MIROIR D'AFFICHAGE (liste des comptes dans /admin/users).
 * Il n'est jamais consulte pour autoriser une action, ni cote client, ni dans les regles.
 */
async function syncUserProfileMirror(user: User, role: 'admin' | 'user') {
  const now = Timestamp.now();

  await setDoc(
    doc(db, 'users', user.uid),
    {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || '',
      role,
      lastLoginAt: now,
      updatedAt: now,
    },
    { merge: true }
  );
}

async function resolveUserRole(user: User): Promise<'admin' | 'user'> {
  const normalizedEmail = normalizeEmailAddress(user.email);

  // 1) Custom claim : source la plus forte, posee par le SDK Admin si un backend est
  //    ajoute un jour. Elle court-circuite la lecture Firestore.
  try {
    const tokenResult = await user.getIdTokenResult();
    if (hasAdminClaim(tokenResult.claims as Record<string, unknown>)) {
      void syncUserProfileMirror(user, 'admin').catch((error) => {
        console.error('Error syncing admin profile mirror:', error);
      });
      return 'admin';
    }
  } catch (error) {
    console.error('Error reading auth claims:', error);
  }

  // 2) Source de verite unique.
  let isAuthorizedAdmin = false;
  try {
    isAuthorizedAdmin = await hasEmailAdminAuthorization(normalizedEmail);
  } catch (error) {
    // Fail-closed : en cas d'erreur de lecture, on n'accorde jamais le role admin.
    console.error('Error reading admin authorization:', error);
    return 'user';
  }

  const role: 'admin' | 'user' = isAuthorizedAdmin ? 'admin' : 'user';

  // 3) Mise a jour du miroir d'affichage (non bloquante pour la decision d'acces).
  try {
    await syncUserProfileMirror(user, role);
  } catch (error) {
    console.error('Error syncing user profile mirror:', error);
  }

  return role;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const syncAccessState = useCallback(async (currentUser: User | null) => {
    setIsLoading(true);
    setUser(currentUser);

    try {
      if (currentUser) {
        setRole(await resolveUserRole(currentUser));
      } else {
        setRole(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      await syncAccessState(currentUser);
    });

    return () => unsubscribe();
  }, [syncAccessState]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      // Fallback for browsers/environments where popups are blocked.
      if (error?.code === 'auth/popup-blocked' || error?.code === 'auth/cancelled-popup-request') {
        await signInWithRedirect(auth, provider);
        return;
      }

      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const refreshAccess = useCallback(async () => {
    await syncAccessState(user || auth.currentUser);
  }, [syncAccessState, user]);

  const value = useMemo(
    () => ({
      user,
      role,
      isAuthenticated: !!user,
      isAdmin: role === 'admin',
      login,
      logout,
      refreshAccess,
      isLoading,
    }),
    [isLoading, refreshAccess, role, user]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
