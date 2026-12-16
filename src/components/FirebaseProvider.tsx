import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser, testConnection, upsertUserProfile } from '../firebase';

interface FirebaseContextValue {
  user: User | null;
  isAuthReady: boolean;
  isSyncActive: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  isAuthReady: false,
  isSyncActive: false,
  authError: null,
  signIn: async () => {},
  signOut: async () => {},
});

export const useFirebase = (): FirebaseContextValue => useContext(FirebaseContext);

export const FirebaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        try {
          await upsertUserProfile(nextUser);
        } catch {
          // Profile upsert errors are logged inside upsertUserProfile
        }
      }
    });
    return () => unsub();
  }, []);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      setAuthError(msg);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutUser();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign out.';
      setAuthError(msg);
    }
  }, []);

  const isSyncActive = Boolean(isAuthReady && user && user.emailVerified);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        isAuthReady,
        isSyncActive,
        authError,
        signIn,
        signOut,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};
