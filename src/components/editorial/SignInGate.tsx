import React, { useRef, useState } from 'react';
import { ArrowRight, Check, Crown, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useUserIdentity } from '../../context/UserIdentityContext';
import './SignInGate.css';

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

  const selectedProfile =
    profiles.find((profile) => profile.username.toLowerCase() === username.toLowerCase()) || profiles[0];

  const handleSelectProfile = (nextUsername: string) => {
    setUsername(nextUsername);
    setError(null);
    window.setTimeout(() => passwordInputRef.current?.focus(), 40);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and passphrase.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await loginWithCredentials(username.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not sign in.');
    }
  };

  return (
    <div className="sign-in-gate">
      <div className="sign-in-gate__grain" aria-hidden="true" />
      <div className="sign-in-gate__wash" aria-hidden="true" />

      <header className="sign-in-gate__topbar" aria-label="Private Press publication information">
        <div className="sign-in-gate__topbar-brand">
          <LockKeyhole size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>Private Press // Member Entry</span>
        </div>
        <div className="sign-in-gate__topbar-meta">
          <span>Nairobi · Sanctuary Desk</span>
          <span aria-hidden="true">/</span>
          <span>Vol. 01 · Issue 08</span>
        </div>
      </header>

      <main className="sign-in-gate__main" id="main-content">
        <section className="press-identity" aria-labelledby="press-title">
          <div className="press-identity__backdrop" aria-hidden="true">
            <span className="press-identity__watermark">SLAPPY</span>
            <img src="/ourphoto/photo-15-sunset-kiss.jpeg" alt="" className="press-identity__portrait" />
            <span className="press-identity__portrait-caption">CONTACT SHEET / {selectedProfile.role}</span>
          </div>

          <div className="press-identity__header">
            <div className="press-identity__metadata">
              <span>Nairobi · Private Sanctuary Archive</span>
              <span aria-hidden="true" />
            </div>
            <h1 id="press-title" className="press-identity__title">
              MR. &amp; MRS.
              <span>SLAPPY</span>
            </h1>
            <p className="press-identity__description">
              Sign into your personal desk to open persistent Sanctuary conversations, leave photo lore notes, and steer the edition.
            </p>
            <div className="press-identity__annotation press-identity__annotation--heart" aria-hidden="true">♥</div>
            <div className="press-identity__annotation press-identity__annotation--underline" aria-hidden="true" />
            <div className="press-identity__annotation press-identity__annotation--crown" aria-hidden="true">
              <Crown size={21} strokeWidth={1.5} />
            </div>
          </div>

          <fieldset className="profile-selector">
            <legend className="profile-selector__legend">
              <span>Select account profile</span>
              <span className="profile-selector__rule" aria-hidden="true" />
              <span className="profile-selector__count" aria-hidden="true">{profiles.length.toString().padStart(2, '0')}</span>
            </legend>

            <div className="profile-selector__cards">
              {profiles.map((account, index) => {
                const selected = username.toLowerCase() === account.username.toLowerCase();
                return (
                  <button
                    key={account.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectProfile(account.username)}
                    className={`profile-card ${selected ? 'profile-card--selected' : ''} profile-card--${index % 2 === 0 ? 'left' : 'right'}`}
                  >
                    <span className="profile-card__photo-wrap">
                      <img src={account.avatarPhoto} alt="" className="profile-card__photo" />
                      <span className="profile-card__film-mark" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                    <span className="profile-card__body">
                      <span className="profile-card__eyebrow">{selected ? 'Selected desk' : 'Private profile'}</span>
                      <span className="profile-card__name">{account.displayName}</span>
                      <span className="profile-card__handle">@{account.username}</span>
                      <span className="profile-card__bio">{account.bio}</span>
                    </span>
                    {account.isAdmin && <span className="profile-card__stamp">Admin</span>}
                    <span className="profile-card__check" aria-hidden="true">
                      <Check size={13} strokeWidth={2.4} />
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </section>

        <section className="credential-desk" aria-labelledby="credentials-title">
          <div className="credential-desk__tape" aria-hidden="true" />
          <div className="credential-desk__paper">
            <div className="credential-desk__paper-edge" aria-hidden="true" />
            <div className="credential-desk__masthead">
              <div>
                <span className="credential-desk__kicker">Archive access / 09</span>
                <h2 id="credentials-title">Desk credentials</h2>
              </div>
              <span className="credential-desk__seal" aria-label="Private archive shield">
                <ShieldCheck size={23} strokeWidth={1.35} aria-hidden="true" />
              </span>
            </div>

            <div className="credential-desk__rule" aria-hidden="true" />

            <form onSubmit={handleSubmit} className="credential-form" noValidate>
              {error && (
                <div id="sign-in-error" role="alert" className="credential-form__error">
                  <span className="credential-form__error-mark" aria-hidden="true">!</span>
                  <span>{error}</span>
                </div>
              )}

              <div className="credential-form__fields">
                <div className="credential-field">
                  <label htmlFor="slappy-login-user">
                    Username or handle <span>(required)</span>
                  </label>
                  <div className="credential-field__input-wrap">
                    <input
                      id="slappy-login-user"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value);
                        setError(null);
                      }}
                      aria-required="true"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'sign-in-error' : undefined}
                      placeholder="mr.slappy"
                    />
                    <span className="credential-field__index" aria-hidden="true">01</span>
                  </div>
                </div>

                <div className="credential-field">
                  <label htmlFor="slappy-login-pass">
                    Passphrase <span>(required)</span>
                  </label>
                  <div className="credential-field__input-wrap">
                    <input
                      ref={passwordInputRef}
                      id="slappy-login-pass"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError(null);
                      }}
                      aria-required="true"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'sign-in-error' : undefined}
                      placeholder="Enter passphrase"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                      className="credential-field__toggle"
                    >
                      {showPassword ? <EyeOff size={17} strokeWidth={1.8} /> : <Eye size={17} strokeWidth={1.8} />}
                    </button>
                    <span className="credential-field__index" aria-hidden="true">02</span>
                  </div>
                </div>
              </div>

              <div className="credential-form__status" role="status" aria-live="polite">
                <span className={`credential-form__status-dot ${submitting ? 'credential-form__status-dot--active' : ''}`} aria-hidden="true" />
                {submitting ? 'CHECKING THE PRIVATE ARCHIVE...' : 'PRIVATE ARCHIVE / READY'}
              </div>

              <button type="submit" disabled={submitting} className="credential-form__submit">
                <span>{submitting ? 'Checking archive' : 'Enter the archive'}</span>
                <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </form>

            <div className="credential-desk__footer">
              <span>Access is provisioned by the archive administrator.</span>
              <span className="credential-desk__barcode" aria-hidden="true">||||| || |||| | |||</span>
            </div>
          </div>
          <div className="credential-desk__approval" aria-hidden="true">
            <Crown size={18} strokeWidth={1.4} />
            <strong>Approved</strong>
            <span>by Slappy</span>
          </div>
        </section>
      </main>

      <footer className="sign-in-gate__footer">
        <span>MR. &amp; MRS. SLAPPY / PRIVATE PRESS</span>
        <span>Issue 08 · For the household archive only</span>
      </footer>
    </div>
  );
};
