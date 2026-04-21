import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db, defaultDb, firebaseRuntimeInfo } from '../../lib/firebase';
import { ALLOW_AUTHENTICATED_ADMIN_TEST_ACCESS } from '../config/access';

interface AuthContextType {
  user: User | null;
  role: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (userDoc.exists()) {
      const data = userDoc.data();
      void touchUserProfile(user, ((data.role as string) || 'user') as 'admin' | 'user').catch((error) => {
        console.error('Error syncing user metadata:', error);
      });

      if (data.role === 'admin') {
        return 'admin';
      }

      if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
        const defaultUserDoc = await getDoc(doc(defaultDb, 'users', user.uid));

        if (defaultUserDoc.exists()) {
          const defaultData = defaultUserDoc.data();
          if ((defaultData.role as string) === 'admin') {
            try {
              await syncUserProfile(user, {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || '',
                role: 'admin',
                createdAt: (defaultData.createdAt as Timestamp | undefined) || Timestamp.now(),
                updatedAt: Timestamp.now(),
              });
            } catch (error) {
              console.error('Error syncing admin profile from default database:', error);
            }
            return 'admin';
          }
        }
      }

      if (isTemporaryAdmin) {
        return 'admin';
      }

      return (data.role as string) || 'user';
    }

    if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
      const defaultUserDoc = await getDoc(doc(defaultDb, 'users', user.uid));

      if (defaultUserDoc.exists()) {
        const data = defaultUserDoc.data();
        const role = (((data.role as string) || 'user') as 'admin' | 'user');
        try {
          await ensureUserProfile(user, role, (data.createdAt as Timestamp | undefined) || Timestamp.now());
        } catch (error) {
          console.error('Error ensuring user profile from default database:', error);
        }

        return isTemporaryAdmin ? 'admin' : role;
      }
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      setUser(user);

      if (user) {
        setRole(await resolveUserRole(user));
      } else {
        setRole(null);
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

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

  const value = useMemo(
    () => ({
      user,
      role,
      isAuthenticated: !!user,
      isAdmin: role === 'admin',
      login,
      logout,
      isLoading,
    }),
    [isLoading, role, user]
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
