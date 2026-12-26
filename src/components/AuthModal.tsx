import { useState } from 'react';
import { Loader2, LogIn, Mail, UserPlus, X } from 'lucide-react';
import { signInEmail, signInWithGooglePopup, signUpEmail } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
}

export function AuthModal({ open, onClose, title = 'Sign in to TRAVELVERSE' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In above, or enable Email/Password under Authentication → Sign-in method.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Invalid email or password.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Switch to Sign In.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password should be at least 6 characters.';
    }
    return 'Authentication failed. Please try again.';
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGooglePopup();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInEmail(email, password);
      } else {
        await signUpEmail(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-400/20 bg-[#0D1B2E] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
            <p className="mt-1 text-xs text-slate-400">
              Sign in to register hotels, book stays, publish cloud reviews, and access your trips.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#07111F] transition-colors hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#07111F] text-[11px] font-bold text-white">
              G
            </span>
          )}
          Continue with Google
        </button>

        <div className="relative flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-400/15" />
          <span>or use email</span>
          <span className="h-px flex-1 bg-slate-400/15" />
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#07111F] p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-[#14B8A6] text-[#07111F] font-semibold' : 'text-slate-300'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              mode === 'signup' ? 'bg-[#14B8A6] text-[#07111F] font-semibold' : 'text-slate-300'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="auth-name">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="auth-email">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="flex items-start gap-2 text-[11px] text-slate-400">
          <Mail className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#38BDF8]" />
          <span>
            Maker access is strictly tied to the verified owner Google account. Passwords are handled directly by Firebase Auth or server-side encrypted hashing.
          </span>
        </p>
      </div>
    </div>
  );
}
