import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './components/FirebaseProvider';
import { UserIdentityProvider } from './context/UserIdentityContext';

// Tier 1 Defense: Detect Google Maps demo key auth / quota errors and notify the app shell
if (typeof window !== 'undefined') {
  (window as any).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    if (
      args.some(
        (arg) =>
          typeof arg === 'string' &&
          (arg.includes('OverQuotaMapError') || arg.includes('QuotaExceededError'))
      )
    ) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
    originalConsoleError.apply(console, args);
  };
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <FirebaseProvider>
      <UserIdentityProvider>
        <App />
      </UserIdentityProvider>
    </FirebaseProvider>
  </ErrorBoundary>
);
