import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { type Firestore, doc, getDoc, getDocFromServer, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db, defaultDb, firebaseRuntimeInfo } from '../../lib/firebase';
import { ALLOW_AUTHENTICATED_ADMIN_TEST_ACCESS } from '../config/access';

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

function normalizeUserRole(role: unknown): 'admin' | 'user' {
  return role === 'admin' ? 'admin' : 'user';
}

function hasAdminClaim(claims: Record<string, unknown>) {
  return claims.admin === true || claims.role === 'admin';
}

function normalizeEmailAddress(value: string | null | undefined) {
  return value?.trim().toLowerCase() || '';
}

async function getDocumentSnapshot(firestoreDb: Firestore, collectionName: string, id: string) {
  const reference = doc(firestoreDb, collectionName, id);

  try {
    return await getDocFromServer(reference);
  } catch (error) {
    console.warn(`Error reading ${collectionName}/${id} from server, falling back to cached snapshot:`, error);
    return getDoc(reference);
  }
}

async function hasEmailAdminAuthorization(email: string) {
  if (!email) {
    return false;
  }

  const authorizationDoc = await getDocumentSnapshot(db, 'adminAuthorizations', email);
  if (authorizationDoc.exists() && authorizationDoc.data().isActive === true) {
    return true;
  }

  if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
    const defaultAuthorizationDoc = await getDocumentSnapshot(defaultDb, 'adminAuthorizations', email);
    return defaultAuthorizationDoc.exists() && defaultAuthorizationDoc.data().isActive === true;
  }

  return false;
}

async function syncUserProfile(
  user: User,
  data: {
    uid?: string;
    email?: string | null;
    displayName?: string;
    role?: string;
    createdAt?: Timestamp;
    lastLoginAt?: Timestamp;
    updatedAt?: Timestamp;
  }
) {
  const writes = [setDoc(doc(db, 'users', user.uid), data, { merge: true })];

  if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
    writes.push(setDoc(doc(defaultDb, 'users', user.uid), data, { merge: true }));
  }

  await Promise.all(writes);
}

async function ensureUserProfile(
  user: User,
  role: 'admin' | 'user',
  createdAt?: Timestamp
) {
  const now = Timestamp.now();

  await syncUserProfile(user, {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || '',
    role,
    createdAt: createdAt || now,
    lastLoginAt: now,
    updatedAt: now,
  });
}

async function touchUserProfile(user: User, role?: 'admin' | 'user') {
  const now = Timestamp.now();

  await syncUserProfile(user, {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || '',
    ...(role ? { role } : {}),
    lastLoginAt: now,
    updatedAt: now,
  });
}

async function resolveUserRole(user: User) {
  const isTemporaryAdmin = ALLOW_AUTHENTICATED_ADMIN_TEST_ACCESS;
  const normalizedEmail = normalizeEmailAddress(user.email);

  try {
    const tokenResult = await user.getIdTokenResult();
    if (hasAdminClaim(tokenResult.claims as Record<string, unknown>)) {
      void touchUserProfile(user, 'admin').catch((error) => {
        console.error('Error syncing admin metadata from auth claims:', error);
      });
      return 'admin';
    }
  } catch (error) {
    console.error('Error reading auth claims:', error);
  }

  try {
    const userDoc = await getDocumentSnapshot(db, 'users', user.uid);

    if (userDoc.exists()) {
      const data = userDoc.data();
      const role = normalizeUserRole(data.role);

      if (role === 'admin') {
        void touchUserProfile(user, 'admin').catch((error) => {
          console.error('Error syncing admin metadata:', error);
        });
        return 'admin';
      }

      if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
        const defaultUserDoc = await getDocumentSnapshot(defaultDb, 'users', user.uid);

        if (defaultUserDoc.exists()) {
          const defaultData = defaultUserDoc.data();
          if (normalizeUserRole(defaultData.role) === 'admin') {
            try {
              await syncUserProfile(user, {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || '',
                role: 'admin',
                createdAt: (defaultData.createdAt as Timestamp | undefined) || Timestamp.now(),
                lastLoginAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
              });
            } catch (error) {
              console.error('Error syncing admin profile from default database:', error);
            }
            return 'admin';
          }
        }
      }

      if (await hasEmailAdminAuthorization(normalizedEmail)) {
        try {
          await syncUserProfile(user, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            role: 'admin',
            createdAt: (data.createdAt as Timestamp | undefined) || Timestamp.now(),
            lastLoginAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
          });
        } catch (error) {
          console.error('Error syncing admin profile from email authorization:', error);
        }

        return 'admin';
      }

      void touchUserProfile(user, role).catch((error) => {
        console.error('Error syncing user metadata:', error);
      });

      if (isTemporaryAdmin) {
        return 'admin';
      }

      return role;
    }

    if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
      const defaultUserDoc = await getDocumentSnapshot(defaultDb, 'users', user.uid);

      if (defaultUserDoc.exists()) {
        const data = defaultUserDoc.data();
        const role = normalizeUserRole(data.role);

        if (role !== 'admin' && await hasEmailAdminAuthorization(normalizedEmail)) {
          try {
            await ensureUserProfile(user, 'admin', (data.createdAt as Timestamp | undefined) || Timestamp.now());
          } catch (error) {
            console.error('Error elevating user from email authorization:', error);
          }

          return 'admin';
        }

        try {
          await ensureUserProfile(user, role, (data.createdAt as Timestamp | undefined) || Timestamp.now());
        } catch (error) {
          console.error('Error ensuring user profile from default database:', error);
        }

        return isTemporaryAdmin ? 'admin' : role;
      }
    }

    if (await hasEmailAdminAuthorization(normalizedEmail)) {
      try {
        await ensureUserProfile(user, 'admin');
      } catch (error) {
        console.error('Error creating admin profile from email authorization:', error);
      }

      return 'admin';
    }

    try {
      await ensureUserProfile(user, 'user');
    } catch (error) {
      console.error('Error creating initial user profile:', error);
    }

    if (isTemporaryAdmin) {
      return 'admin';
    }

    return 'user';
  } catch (error) {
    console.error('Error fetching user role:', error);
    return isTemporaryAdmin ? 'admin' : 'user';
  }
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
