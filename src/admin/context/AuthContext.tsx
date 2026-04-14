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
import { DEFAULT_ADMIN_EMAILS } from '../types';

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
    updatedAt?: Timestamp;
  }
) {
  await setDoc(doc(db, 'users', user.uid), data, { merge: true });
}

async function resolveUserRole(user: User) {
  const normalizedEmail = (user.email || '').toLowerCase();
  const isBootstrapAdmin = normalizedEmail ? DEFAULT_ADMIN_EMAILS.includes(normalizedEmail) : false;

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (userDoc.exists()) {
      const data = userDoc.data();

      if (data.role === 'admin') {
        return 'admin';
      }

      if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
        const defaultUserDoc = await getDoc(doc(defaultDb, 'users', user.uid));

        if (defaultUserDoc.exists()) {
          const defaultData = defaultUserDoc.data();
          if ((defaultData.role as string) === 'admin' || isBootstrapAdmin) {
            await syncUserProfile(user, {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || '',
              role: 'admin',
              createdAt: (defaultData.createdAt as Timestamp | undefined) || Timestamp.now(),
              updatedAt: Timestamp.now(),
            });
            return 'admin';
          }
        }
      }

      // Keep bootstrap admins in sync if a stale role is present.
      if (isBootstrapAdmin && data.role !== 'admin') {
        await syncUserProfile(user, {
          role: 'admin',
          updatedAt: Timestamp.now(),
        });
        return 'admin';
      }

      return (data.role as string) || (isBootstrapAdmin ? 'admin' : 'user');
    }

    if (firebaseRuntimeInfo.firestoreDatabaseId !== '(default)') {
      const defaultUserDoc = await getDoc(doc(defaultDb, 'users', user.uid));

      if (defaultUserDoc.exists()) {
        const data = defaultUserDoc.data();
        const role = ((data.role as string) || (isBootstrapAdmin ? 'admin' : 'user')) as string;

        if (role !== 'admin') {
          await syncUserProfile(user, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            role,
            createdAt: (data.createdAt as Timestamp | undefined) || Timestamp.now(),
            updatedAt: Timestamp.now(),
          });
        }

        return role;
      }
    }

    if (isBootstrapAdmin) {
      await syncUserProfile(user, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || '',
        role: 'admin',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return 'admin';
    }

    return 'user';
  } catch (error) {
    console.error('Error fetching user role:', error);
    return isBootstrapAdmin ? 'admin' : 'user';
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
