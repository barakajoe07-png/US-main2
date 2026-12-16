import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useFirebase } from '../components/FirebaseProvider';

export type CoupleRole = 'Mr. Slappy' | 'Mrs. Slappy';

export interface UserProfile {
  role: CoupleRole;
  title: string;
  emoji: string;
  nickname: string;
  accentColor: string;
  badgeBg: string;
  signature: string;
  googleUid?: string;
  googleEmail?: string;
}

export interface AuthUserAccount {
  id: string;
  username: string;
  displayName: string;
  role: CoupleRole;
  isAdmin: boolean;
  avatarPhoto: string;
  bio: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AccountHint {
  id: string;
  username: string;
  displayName: string;
  role: CoupleRole;
  isAdmin: boolean;
  avatarPhoto: string;
  bio: string;
}

export const SLAPPY_PROFILES: Record<CoupleRole, UserProfile> = {
  'Mr. Slappy': {
    role: 'Mr. Slappy',
    title: 'Architect of Chaos & Master of the Aux Cord',
    emoji: '👑',
    nickname: 'Mr. Slappy',
    accentColor: '#D9F044',
    badgeBg: 'bg-[#171714] text-[#D9F044]',
    signature: 'Always, Mr. Slappy.',
  },
  'Mrs. Slappy': {
    role: 'Mrs. Slappy',
    title: 'Supreme Ruler of Duvets & 100% Argument Champion',
    emoji: '💅',
    nickname: 'Mrs. Slappy',
    accentColor: '#8E3542',
    badgeBg: 'bg-[#8E3542] text-white',
    signature: 'Always, Mrs. Slappy.',
  },
};

const STORAGE_KEY_IDENTITY = 'slappy_recognized_identity';
const STORAGE_KEY_BINDINGS = 'slappy_google_bindings';
const STORAGE_KEY_TOKEN = 'slappy_auth_token';

export interface UserIdentityContextValue {
  identity: CoupleRole;
  partner: CoupleRole;
  profile: UserProfile;
  partnerProfile: UserProfile;
  isRecognized: boolean;
  authUser: AuthUserAccount | null;
  accountHints: AccountHint[];
  authLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authToken: string | null;
  switchIdentity: (role: CoupleRole) => void;
  bindGoogleAccount: (role: CoupleRole, uid: string, email?: string) => void;
  clearDeviceMemory: () => void;
  loginWithCredentials: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutSession: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const UserIdentityContext = createContext<UserIdentityContextValue>({
  identity: 'Mr. Slappy',
  partner: 'Mrs. Slappy',
  profile: SLAPPY_PROFILES['Mr. Slappy'],
  partnerProfile: SLAPPY_PROFILES['Mrs. Slappy'],
  isRecognized: false,
  authUser: null,
  accountHints: [],
  authLoading: true,
  isAuthenticated: false,
  isAdmin: false,
  authToken: null,
  switchIdentity: () => {},
  bindGoogleAccount: () => {},
  clearDeviceMemory: () => {},
  loginWithCredentials: async () => ({ ok: false }),
  logoutSession: async () => {},
  refreshAuth: async () => {},
  authFetch: (input, init) => fetch(input, init),
});

export const useUserIdentity = (): UserIdentityContextValue => useContext(UserIdentityContext);

export const UserIdentityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user: firebaseUser } = useFirebase();

  const [identity, setIdentity] = useState<CoupleRole>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_IDENTITY);
      if (saved === 'Mr. Slappy' || saved === 'Mrs. Slappy') return saved;
    } catch {}
    return 'Mr. Slappy';
  });

  const [isRecognized, setIsRecognized] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY_IDENTITY));
    } catch {
      return false;
    }
  });

  const [bindings, setBindings] = useState<Partial<Record<CoupleRole, { uid: string; email?: string }>>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BINDINGS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });

  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_TOKEN);
    } catch {
      return null;
    }
  });

  const [authUser, setAuthUser] = useState<AuthUserAccount | null>(null);
  const [accountHints, setAccountHints] = useState<AccountHint[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const authFetch = useCallback(
    (input: RequestInfo | URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (authToken && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      return fetch(input, { ...init, headers, credentials: 'include' });
    },
    [authToken]
  );

  const refreshAuth = useCallback(async () => {
    try {
      const token = (() => {
        try {
          return authToken || localStorage.getItem(STORAGE_KEY_TOKEN);
        } catch {
          return authToken;
        }
      })();
      const res = await fetch('/api/auth/me', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.accounts)) {
          setAccountHints(data.accounts);
        }
        if (data.user) {
          setAuthUser(data.user);
          setIdentity(data.user.role);
          setIsRecognized(true);
          try {
            localStorage.setItem(STORAGE_KEY_IDENTITY, data.user.role);
          } catch {}
        } else {
          setAuthUser(null);
        }
      }
    } catch (err) {
      console.warn('Auth check notice:', err);
    } finally {
      setAuthLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const loginWithCredentials = useCallback(async (username: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || 'Sign-in failed' };
      }
      setAuthUser(data.user);
      setIdentity(data.user.role);
      setIsRecognized(true);
      if (data.token) {
        setAuthToken(data.token);
        try {
          localStorage.setItem(STORAGE_KEY_TOKEN, data.token);
        } catch {}
      }
      try {
        localStorage.setItem(STORAGE_KEY_IDENTITY, data.user.role);
      } catch {}
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error contacting server.' };
    }
  }, []);

  const logoutSession = useCallback(async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setAuthUser(null);
    setAuthToken(null);
    try {
      localStorage.removeItem(STORAGE_KEY_TOKEN);
    } catch {}
  }, [authFetch]);

  useEffect(() => {
    if (firebaseUser) {
      const matchedRole = (Object.keys(bindings) as CoupleRole[]).find(
        (r) => bindings[r]?.uid === firebaseUser.uid
      );
      if (matchedRole && !authUser) {
        setIdentity(matchedRole);
        setIsRecognized(true);
      }
    }
  }, [firebaseUser, bindings, authUser]);

  const switchIdentity = useCallback((role: CoupleRole) => {
    setIdentity(role);
    setIsRecognized(true);
    try {
      localStorage.setItem(STORAGE_KEY_IDENTITY, role);
    } catch {}
  }, []);

  const bindGoogleAccount = useCallback((role: CoupleRole, uid: string, email?: string) => {
    setIdentity(role);
    setIsRecognized(true);
    setBindings((prev) => {
      const updated = { ...prev, [role]: { uid, email } };
      try {
        localStorage.setItem(STORAGE_KEY_BINDINGS, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    try {
      localStorage.setItem(STORAGE_KEY_IDENTITY, role);
    } catch {}
  }, []);

  const clearDeviceMemory = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_IDENTITY);
      localStorage.removeItem(STORAGE_KEY_BINDINGS);
      localStorage.removeItem(STORAGE_KEY_TOKEN);
    } catch {}
    setAuthUser(null);
    setAuthToken(null);
    setIsRecognized(false);
    setBindings({});
  }, []);

  const partner: CoupleRole = identity === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy';
  const baseProfile = SLAPPY_PROFILES[identity];
  const profile: UserProfile = {
    ...baseProfile,
    nickname: authUser?.displayName || baseProfile.nickname,
    googleUid: bindings[identity]?.uid,
    googleEmail: bindings[identity]?.email,
  };
  const partnerProfile: UserProfile = {
    ...SLAPPY_PROFILES[partner],
    googleUid: bindings[partner]?.uid,
    googleEmail: bindings[partner]?.email,
  };

  return (
    <UserIdentityContext.Provider
      value={{
        identity,
        partner,
        profile,
        partnerProfile,
        isRecognized,
        authUser,
        accountHints,
        authLoading,
        isAuthenticated: Boolean(authUser),
        isAdmin: Boolean(authUser?.isAdmin),
        authToken,
        switchIdentity,
        bindGoogleAccount,
        clearDeviceMemory,
        loginWithCredentials,
        logoutSession,
        refreshAuth,
        authFetch,
      }}
    >
      {children}
    </UserIdentityContext.Provider>
  );
};
