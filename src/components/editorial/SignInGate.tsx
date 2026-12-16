import React, { useState, useRef } from 'react';
import { Lock, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useUserIdentity } from '../../context/UserIdentityContext';

export const SignInGate: React.FC = () => {
  const { accountHints, loginWithCredentials } = useUserIdentity();
  const [username, setUsername] = useState('mr.slappy');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const profiles =
    accountHints.length > 0
      ? accountHints
      : [
          {
            id: 'usr_mr_slappy',
            username: 'mr.slappy',
            displayName: 'Mr. Slappy',
            role: 'Mr. Slappy' as const,
            isAdmin: true,
            avatarPhoto: '/ourphoto/photo-04-flowers-give.jpeg',
            bio: 'Curator of midnight tunes & impromptu bouquets.',
          },
          {
            id: 'usr_mrs_slappy',
            username: 'mrs.slappy',
            displayName: 'Mrs. Slappy',
            role: 'Mrs. Slappy' as const,
            isAdmin: true,
            avatarPhoto: '/ourphoto/photo-09-mrs-portrait.jpeg',
            bio: 'Keeper of crimson sunsets & crispy fries law.',
          },
        ];

  const handleSelectProfile = (u: string) => {
    setUsername(u);
    setError(null);
    setTimeout(() => passwordInputRef.current?.focus(), 40);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and passphrase.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await loginWithCredentials(username.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Could not sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EFE6] text-[#141413] flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-10 relative overflow-x-clip">
      {/* Top Issue Strip */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between border-b border-[#141413]/25 pb-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#5E5A50]">
        <span>PRIVATE PRESS // MEMBER ENTRY</span>
        <span className="flex items-center gap-1.5 text-[#A84735] font-bold">
          <Lock className="w-3 h-3" /> VOL. 01 · ISSUE 08
        </span>
      </div>

      {/* Main Spread */}
      <div className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Editorial Masthead & Identity Pickers */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A84735] mb-2">
              NAIROBI · PRIVATE SANCTUARY ARCHIVE
            </p>
            <h1 className="font-serif text-[clamp(2.8rem,9vw,5.4rem)] leading-[0.88] tracking-[-0.03em] text-[#141413]">
              MR. &amp; MRS.
              <br />
              <span className="italic text-[#A84735]">SLAPPY</span>
            </h1>
            <p className="mt-4 font-serif text-base sm:text-lg text-[#33312B] max-w-md leading-relaxed">
              Sign into your personal desk to open persistent Sanctuary conversations, leave photo lore notes, and steer the edition.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E5A50]">
              SELECT ACCOUNT PROFILE
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profiles.map((acc) => {
                const selected = username.toLowerCase() === acc.username.toLowerCase();
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleSelectProfile(acc.username)}
                    className={`pressable text-left border p-3 transition-colors flex items-center gap-3 ${
                      selected
                        ? 'border-[#141413] bg-[#EAE4D7] shadow-[3px_3px_0px_#141413]'
                        : 'border-[#141413]/25 bg-[#FBF9F4] hover:border-[#141413]/70'
                    }`}
                  >
                    <div className="w-12 h-14 shrink-0 overflow-hidden border border-[#141413]/25 bg-[#141413]">
                      <img
                        src={acc.avatarPhoto}
                        alt={acc.displayName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif text-lg leading-tight font-semibold truncate">
                          {acc.displayName}
                        </span>
                        {acc.isAdmin && (
                          <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 bg-[#D9F044] text-[#141413] border border-[#141413] shrink-0">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-[#5E5A50] truncate mt-0.5">
                        @{acc.username}
                      </div>
                      <p className="text-[11px] text-[#33312B]/80 line-clamp-1 mt-1">
                        {acc.bio}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Printed Entry Card Form */}
        <div className="lg:col-span-5 border border-[#141413] bg-[#FBF9F4] p-5 sm:p-7 shadow-[6px_6px_0px_#141413]">
          <div className="flex items-center justify-between border-b border-[#141413]/20 pb-3 mb-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] font-bold">
              DESK CREDENTIALS
            </span>
            <ShieldCheck className="w-4 h-4 text-[#A84735]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="slappy-login-user"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] mb-1.5"
              >
                USERNAME OR HANDLE
              </label>
              <input
                id="slappy-login-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="mr.slappy or mrs.slappy"
                className="w-full border border-[#141413]/40 bg-white px-3.5 py-2.5 font-mono text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label
                htmlFor="slappy-login-pass"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5A50] mb-1.5"
              >
                PASSPHRASE
              </label>
              <div className="relative">
                <input
                  ref={passwordInputRef}
                  id="slappy-login-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter passphrase"
                  className="w-full border border-[#141413]/40 bg-white px-3.5 py-2.5 pr-11 font-mono text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5E5A50] hover:text-[#141413]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#B52D28] bg-[#B52D28]/10 px-3 py-2 font-mono text-xs text-[#B52D28]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="pressable w-full bg-[#141413] text-[#F3EFE6] hover:bg-[#A84735] transition-colors py-3 px-4 font-mono text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? 'VERIFYING...' : 'ENTER THE ARCHIVE'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-dashed border-[#141413]/25 font-mono text-[10px] leading-relaxed text-[#5E5A50] space-y-1">
            <div>
              INITIAL PASSWORDS: <span className="text-[#141413] font-bold">slappy</span> for both{' '}
              <code className="bg-[#EAE4D7] px-1">mr.slappy</code> &amp;{' '}
              <code className="bg-[#EAE4D7] px-1">mrs.slappy</code>.
            </div>
            <div>Change passwords, add logins, or configure Kimi AI inside 09 ADMIN once signed in.</div>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="max-w-5xl w-full mx-auto border-t border-[#141413]/25 pt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#5E5A50]">
        <span>MR. &amp; MRS. SLAPPY // PRIVATE PRESS</span>
        <span>PERSISTENT CHAT · CHAT LOCK · KIMI &amp; GEMINI AI</span>
      </div>
    </div>
  );
};
