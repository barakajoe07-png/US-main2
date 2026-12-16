"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseProvider = exports.useFirebase = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const auth_1 = require("firebase/auth");
const firebase_1 = require("../firebase");
const FirebaseContext = (0, react_1.createContext)({
    user: null,
    isAuthReady: false,
    isSyncActive: false,
    authError: null,
    signIn: async () => { },
    signOut: async () => { },
});
const useFirebase = () => (0, react_1.useContext)(FirebaseContext);
exports.useFirebase = useFirebase;
const FirebaseProvider = ({ children }) => {
    const [user, setUser] = (0, react_1.useState)(null);
    const [isAuthReady, setIsAuthReady] = (0, react_1.useState)(false);
    const [authError, setAuthError] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        void (0, firebase_1.testConnection)();
        const unsub = (0, auth_1.onAuthStateChanged)(firebase_1.auth, async (nextUser) => {
            setUser(nextUser);
            setIsAuthReady(true);
            if (nextUser && nextUser.emailVerified) {
                try {
                    await (0, firebase_1.upsertUserProfile)(nextUser);
                }
                catch {
                    // Profile upsert errors are logged inside upsertUserProfile
                }
            }
        });
        return () => unsub();
    }, []);
    const signIn = (0, react_1.useCallback)(async () => {
        setAuthError(null);
        try {
            await (0, firebase_1.signInWithGoogle)();
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
            setAuthError(msg);
        }
    }, []);
    const signOut = (0, react_1.useCallback)(async () => {
        setAuthError(null);
        try {
            await (0, firebase_1.signOutUser)();
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : 'Unable to sign out.';
            setAuthError(msg);
        }
    }, []);
    const isSyncActive = Boolean(isAuthReady && user && user.emailVerified);
    return ((0, jsx_runtime_1.jsx)(FirebaseContext.Provider, { value: {
            user,
            isAuthReady,
            isSyncActive,
            authError,
            signIn,
            signOut,
        }, children: children }));
};
exports.FirebaseProvider = FirebaseProvider;
