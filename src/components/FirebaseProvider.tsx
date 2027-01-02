import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

export interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  authReady: false,
  user: null,
  isAdmin: false,
  isSigningIn: false,
  authError: null,
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
});

function sanitizeDisplayName(raw: string | null | undefined, fallbackEmail: string | null | undefined): string {
  const base = (raw || fallbackEmail?.split('@')[0] || 'Usuario').trim();
  return base.slice(0, 120) || 'Usuario';
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const emailVerified = nextUser.emailVerified === true;
      let adminFlag =
        emailVerified && (nextUser.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if (emailVerified && !adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          if (adminDoc.exists()) {
            adminFlag = true;
          }
        } catch {
          // Not an admin or unable to check — stay false safely.
        }
      }

      setIsAdmin(adminFlag);

      if (emailVerified && nextUser.email) {
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: sanitizeDisplayName(nextUser.displayName, nextUser.email),
              email: nextUser.email.slice(0, 200),
              role: adminFlag ? 'desarrollador' : 'estudiante',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${nextUser.uid}`);
        }
      }

      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Revisa que las ventanas emergentes estén permitidas.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('No se pudo cerrar sesión.');
    }
  }, []);

  const value = useMemo<FirebaseContextValue>(
    () => ({
      authReady,
      user,
      isAdmin,
      isSigningIn,
      authError,
      signInWithGoogle,
      signOutUser,
    }),
    [authReady, user, isAdmin, isSigningIn, authError, signInWithGoogle, signOutUser]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};

export function useFirebase(): FirebaseContextValue {
  return useContext(FirebaseContext);
}
