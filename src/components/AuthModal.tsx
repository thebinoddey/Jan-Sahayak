import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  loginLocalAccount,
  registerLocalAccount,
  signOutAuthUser,
} from '../services/storageService';
import type { AuthIdentifierType, PrototypeAuthUser } from '../types/assistant';

interface AuthModalProps {
  isOpen: boolean;
  currentUser: PrototypeAuthUser | null;
  onAuthSuccess: (user: PrototypeAuthUser | null) => void;
  onClose: () => void;
}

type AuthMode = 'signup' | 'login';

function validateCredentials(
  mode: AuthMode,
  identifierType: AuthIdentifierType,
  identifier: string,
  password: string
): string | null {
  const trimmed = identifier.trim();
  if (identifierType === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
  } else {
    const digits = trimmed.replace(/\D/g, '');
    const normalized =
      digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (!/^\d{10}$/.test(normalized)) {
      return 'Please enter a valid 10-digit mobile number.';
    }
  }

  if (password.length < 6) {
    return mode === 'signup'
      ? 'Password must be at least 6 characters.'
      : 'Please enter your password (at least 6 characters).';
  }

  return null;
}

export function AuthModal({
  isOpen,
  currentUser,
  onAuthSuccess,
  onClose,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signup');
  const [identifierType, setIdentifierType] = useState<AuthIdentifierType>('email');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [googleNoticeOpen, setGoogleNoticeOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setGoogleNoticeOpen(false);
    }
  }, [isOpen, mode, identifierType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleNoticeOpen(false);

    const validationError = validateCredentials(
      mode,
      identifierType,
      identifier,
      password
    );
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    const result =
      mode === 'signup'
        ? registerLocalAccount({
            fullName,
            identifierType,
            identifier,
            password,
          })
        : loginLocalAccount({
            identifierType,
            identifier,
            password,
          });

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    setFullName('');
    setIdentifier('');
    setPassword('');
    setErrorMsg(null);
    onAuthSuccess(result.user);
    onClose();
  };

  const handleGoogleClick = () => {
    setErrorMsg(null);
    setGoogleNoticeOpen(true);
  };

  const handleSignOut = () => {
    signOutAuthUser();
    onAuthSuccess(null);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="auth-modal">
        <div className="auth-modal-header">
          <div>
            <h2 id="auth-modal-title" className="auth-modal-title">
              {currentUser
                ? 'Your Account'
                : mode === 'signup'
                  ? 'Create your JanSahayak account'
                  : 'Welcome back'}
            </h2>
            <p className="auth-modal-subtitle">
              {currentUser
                ? 'Signed in locally on this browser'
                : 'Save preferences locally — no external servers used'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close account dialog"
          >
            <X size={17} />
          </button>
        </div>

        {currentUser ? (
          <div className="auth-account-panel">
            <div className="auth-account-card">
              <div className="auth-account-avatar" aria-hidden="true">
                <User size={22} />
              </div>
              <div className="auth-account-info">
                <strong>{currentUser.fullName || 'JanSahayak Citizen'}</strong>
                <span>
                  {currentUser.identifierType === 'phone'
                    ? `+91 ${currentUser.identifier}`
                    : currentUser.identifier}
                </span>
              </div>
            </div>

            <div className="inline-trust-pill">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Local prototype session stored only on this device</span>
            </div>

            <button
              type="button"
              className="secondary-link-btn auth-signout-btn"
              onClick={handleSignOut}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <>
            <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-mode-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Sign Up
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-mode-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => setMode('login')}
              >
                Log In
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && (
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-fullname">
                    Full Name <span className="auth-optional">(optional)</span>
                  </label>
                  <div className="auth-input-wrap">
                    <User size={16} className="auth-field-icon" aria-hidden="true" />
                    <input
                      id="auth-fullname"
                      type="text"
                      className="auth-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Asha Devi"
                      autoComplete="name"
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <div className="auth-label-row">
                  <label className="auth-label" htmlFor="auth-identifier">
                    {identifierType === 'email' ? 'Email Address' : 'Mobile Number'}
                  </label>
                  <div
                    className="auth-id-toggle"
                    role="group"
                    aria-label="Choose email or phone"
                  >
                    <button
                      type="button"
                      className={`auth-id-pill ${identifierType === 'email' ? 'active' : ''}`}
                      onClick={() => {
                        setIdentifierType('email');
                        setIdentifier('');
                      }}
                    >
                      Email
                    </button>
                    <button
                      type="button"
                      className={`auth-id-pill ${identifierType === 'phone' ? 'active' : ''}`}
                      onClick={() => {
                        setIdentifierType('phone');
                        setIdentifier('');
                      }}
                    >
                      Phone
                    </button>
                  </div>
                </div>

                <div className="auth-input-wrap">
                  {identifierType === 'email' ? (
                    <Mail size={16} className="auth-field-icon" aria-hidden="true" />
                  ) : (
                    <Phone size={16} className="auth-field-icon" aria-hidden="true" />
                  )}
                  <input
                    id="auth-identifier"
                    type={identifierType === 'email' ? 'email' : 'tel'}
                    inputMode={identifierType === 'email' ? 'email' : 'tel'}
                    className="auth-input"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={
                      identifierType === 'email'
                        ? 'you@example.com'
                        : '10-digit mobile number'
                    }
                    autoComplete={identifierType === 'email' ? 'email' : 'tel'}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Minimum 6 characters"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="auth-error-banner" role="alert">
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button type="submit" className="primary-btn auth-submit-btn">
                {mode === 'signup' ? 'Create Account' : 'Log In'}
              </button>
            </form>

            <div className="auth-divider" aria-hidden="true">
              <span>or</span>
            </div>

            <button
              type="button"
              className="google-auth-btn"
              onClick={handleGoogleClick}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
              </span>
            </button>

            {googleNoticeOpen && (
              <div className="google-prototype-notice" role="status">
                <strong>Google Sign-In · UI Preview Only</strong>
                <p>
                  Google authentication API is not connected in this prototype. Please
                  register or log in using your email or phone and password above.
                </p>
              </div>
            )}

            <p className="auth-footnote">
              Prototype account details stay strictly in your browser&apos;s local
              storage.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
