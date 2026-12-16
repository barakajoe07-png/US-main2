"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserIdentityProvider = exports.useUserIdentity = exports.SLAPPY_PROFILES = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const FirebaseProvider_1 = require("../components/FirebaseProvider");
exports.SLAPPY_PROFILES = {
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
const UserIdentityContext = (0, react_1.createContext)({
    identity: 'Mr. Slappy',
    partner: 'Mrs. Slappy',
    profile: exports.SLAPPY_PROFILES['Mr. Slappy'],
    partnerProfile: exports.SLAPPY_PROFILES['Mrs. Slappy'],
    isRecognized: false,
    authUser: null,
    accountHints: [],
    authLoading: true,
    isAuthenticated: false,
    isAdmin: false,
    authToken: null,
    switchIdentity: () => { },
    bindGoogleAccount: () => { },
    clearDeviceMemory: () => { },
    loginWithCredentials: async () => ({ ok: false }),
    logoutSession: async () => { },
    refreshAuth: async () => { },
    authFetch: (input, init) => fetch(input, init),
});
const useUserIdentity = () => (0, react_1.useContext)(UserIdentityContext);
exports.useUserIdentity = useUserIdentity;
const UserIdentityProvider = ({ children }) => {
    const { user: firebaseUser } = (0, FirebaseProvider_1.useFirebase)();
    const [identity, setIdentity] = (0, react_1.useState)(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_IDENTITY);
            if (saved === 'Mr. Slappy' || saved === 'Mrs. Slappy')
                return saved;
        }
        catch { }
        return 'Mr. Slappy';
    });
    const [isRecognized, setIsRecognized] = (0, react_1.useState)(() => {
        try {
            return Boolean(localStorage.getItem(STORAGE_KEY_IDENTITY));
        }
        catch {
            return false;
        }
    });
    const [bindings, setBindings] = (0, react_1.useState)(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_BINDINGS);
            if (raw)
                return JSON.parse(raw);
        }
        catch { }
        return {};
    });
    const [authToken, setAuthToken] = (0, react_1.useState)(() => {
        try {
            return localStorage.getItem(STORAGE_KEY_TOKEN);
        }
        catch {
            return null;
        }
    });
    const [authUser, setAuthUser] = (0, react_1.useState)(null);
    const [accountHints, setAccountHints] = (0, react_1.useState)([]);
    const [authLoading, setAuthLoading] = (0, react_1.useState)(true);
    const authFetch = (0, react_1.useCallback)((input, init = {}) => {
        const headers = new Headers(init.headers || {});
        if (authToken && !headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${authToken}`);
        }
        return fetch(input, { ...init, headers, credentials: 'include' });
    }, [authToken]);
    const refreshAuth = (0, react_1.useCallback)(async () => {
        try {
            const token = (() => {
                try {
                    return authToken || localStorage.getItem(STORAGE_KEY_TOKEN);
                }
                catch {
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
                    }
                    catch { }
                }
                else {
                    setAuthUser(null);
                }
            }
        }
        catch (err) {
            console.warn('Auth check notice:', err);
        }
        finally {
            setAuthLoading(false);
        }
    }, [authToken]);
    (0, react_1.useEffect)(() => {
        refreshAuth();
    }, [refreshAuth]);
    const loginWithCredentials = (0, react_1.useCallback)(async (username, password) => {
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
                }
                catch { }
            }
            try {
                localStorage.setItem(STORAGE_KEY_IDENTITY, data.user.role);
            }
            catch { }
            return { ok: true };
        }
        catch {
            return { ok: false, error: 'Network error contacting server.' };
        }
    }, []);
    const logoutSession = (0, react_1.useCallback)(async () => {
        try {
            await authFetch('/api/auth/logout', { method: 'POST' });
        }
        catch { }
        setAuthUser(null);
        setAuthToken(null);
        try {
            localStorage.removeItem(STORAGE_KEY_TOKEN);
        }
        catch { }
    }, [authFetch]);
    (0, react_1.useEffect)(() => {
        if (firebaseUser) {
            const matchedRole = Object.keys(bindings).find((r) => bindings[r]?.uid === firebaseUser.uid);
            if (matchedRole && !authUser) {
                setIdentity(matchedRole);
                setIsRecognized(true);
            }
        }
    }, [firebaseUser, bindings, authUser]);
    const switchIdentity = (0, react_1.useCallback)((role) => {
        setIdentity(role);
        setIsRecognized(true);
        try {
            localStorage.setItem(STORAGE_KEY_IDENTITY, role);
        }
        catch { }
    }, []);
    const bindGoogleAccount = (0, react_1.useCallback)((role, uid, email) => {
        setIdentity(role);
        setIsRecognized(true);
        setBindings((prev) => {
            const updated = { ...prev, [role]: { uid, email } };
            try {
                localStorage.setItem(STORAGE_KEY_BINDINGS, JSON.stringify(updated));
            }
            catch { }
            return updated;
        });
        try {
            localStorage.setItem(STORAGE_KEY_IDENTITY, role);
        }
        catch { }
    }, []);
    const clearDeviceMemory = (0, react_1.useCallback)(() => {
        try {
            localStorage.removeItem(STORAGE_KEY_IDENTITY);
            localStorage.removeItem(STORAGE_KEY_BINDINGS);
            localStorage.removeItem(STORAGE_KEY_TOKEN);
        }
        catch { }
        setAuthUser(null);
        setAuthToken(null);
        setIsRecognized(false);
        setBindings({});
    }, []);
    const partner = identity === 'Mr. Slappy' ? 'Mrs. Slappy' : 'Mr. Slappy';
    const baseProfile = exports.SLAPPY_PROFILES[identity];
    const profile = {
        ...baseProfile,
        nickname: authUser?.displayName || baseProfile.nickname,
        googleUid: bindings[identity]?.uid,
        googleEmail: bindings[identity]?.email,
    };
    const partnerProfile = {
        ...exports.SLAPPY_PROFILES[partner],
        googleUid: bindings[partner]?.uid,
        googleEmail: bindings[partner]?.email,
    };
    return ((0, jsx_runtime_1.jsx)(UserIdentityContext.Provider, { value: {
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
        }, children: children }));
};
exports.UserIdentityProvider = UserIdentityProvider;
