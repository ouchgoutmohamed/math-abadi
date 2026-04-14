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
import { auth, db } from '../../lib/firebase';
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

async function resolveUserRole(user: User) {
  const normalizedEmail = (user.email || '').toLowerCase();
  const isBootstrapAdmin = normalizedEmail ? DEFAULT_ADMIN_EMAILS.includes(normalizedEmail) : false;

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (userDoc.exists()) {
      const data = userDoc.data();

      // Keep bootstrap admins in sync if a stale role is present.
      if (isBootstrapAdmin && data.role !== 'admin') {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            role: 'admin',
            updatedAt: Timestamp.now(),
          },
          { merge: true }
        );
        return 'admin';
      }

      return (data.role as string) || (isBootstrapAdmin ? 'admin' : 'user');
    }

    if (isBootstrapAdmin) {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || '',
          role: 'admin',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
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
