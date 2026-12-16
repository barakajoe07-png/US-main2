"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsx_runtime_1 = require("react/jsx-runtime");
const client_1 = require("react-dom/client");
const App_tsx_1 = __importDefault(require("./App.tsx"));
require("./index.css");
const ErrorBoundary_1 = require("./components/ErrorBoundary");
const FirebaseProvider_1 = require("./components/FirebaseProvider");
const UserIdentityContext_1 = require("./context/UserIdentityContext");
// Tier 1 Defense: Detect Google Maps demo key auth / quota errors and notify the app shell
if (typeof window !== 'undefined') {
    window.gm_authFailure = () => {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };
    const originalConsoleError = console.error;
    console.error = (...args) => {
        if (args.some((arg) => typeof arg === 'string' &&
            (arg.includes('OverQuotaMapError') || arg.includes('QuotaExceededError')))) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        originalConsoleError.apply(console, args);
    };
}
(0, client_1.createRoot)(document.getElementById('root')).render((0, jsx_runtime_1.jsx)(ErrorBoundary_1.ErrorBoundary, { children: (0, jsx_runtime_1.jsx)(FirebaseProvider_1.FirebaseProvider, { children: (0, jsx_runtime_1.jsx)(UserIdentityContext_1.UserIdentityProvider, { children: (0, jsx_runtime_1.jsx)(App_tsx_1.default, {}) }) }) }));
