import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Shield,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { isMakerUser, MAKER_EMAIL } from '../lib/firebase';
import type { HotelBooking, HotelListing, PaymentConfig } from '../types/travel';

interface AdminStatus {
  configured: boolean;
  source: 'env' | 'claimed' | 'unset';
  siteLocked: boolean;
  makerEmail: string;
}

interface MakerPanelViewProps {
  user: User | null;
  paymentConfig: PaymentConfig;
  hotels: HotelListing[];
  myBookings: HotelBooking[];
  makerToken: string | null;
  onSetMakerToken: (token: string | null) => void;
  onSiteLockChanged: (locked: boolean) => void;
  onRequireSignIn: () => void;
}

export function MakerPanelView({
  user,
  paymentConfig,
  hotels,
  myBookings,
  makerToken,
  onSetMakerToken,
  onSiteLockChanged,
  onRequireSignIn,
}: MakerPanelViewProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [enableLockNow, setEnableLockNow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isVerifiedMaker = isMakerUser(user);

  const refreshStatus = async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatus;
        setStatus(data);
        onSiteLockChanged(Boolean(data.siteLocked));
      }
    } catch {
      // ignore transient errors
    }
  };

  useEffect(() => {
    void refreshStatus();
  }, []);

  const handleSetupMakerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!isVerifiedMaker || !user?.email) {
      setError(`Only the verified maker account (${MAKER_EMAIL}) can create the password.`);
      return;
    }
    if (passcode.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          passcode,
          enableLockImmediately: enableLockNow,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; siteLocked?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not set up maker password.');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      onSetMakerToken(data.token || null);
      onSiteLockChanged(Boolean(data.siteLocked));
      setMessage('Maker password created and hashed securely on the server. Nobody else can view or replace it.');
      await refreshStatus();
    } catch {
      setError('Network error while saving maker password.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyMakerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; siteLocked?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Incorrect password.');
        return;
      }
      setPasscode('');
      onSetMakerToken(data.token || null);
      onSiteLockChanged(Boolean(data.siteLocked));
      setMessage('Maker session unlocked.');
    } catch {
      setError('Network error verifying password.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSiteLock = async () => {
    if (!makerToken || !status) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/lock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${makerToken}`,
        },
        body: JSON.stringify({ siteLocked: !status.siteLocked }),
      });
      const data = (await res.json()) as { ok?: boolean; siteLocked?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not update website lock.');
        return;
      }
      setStatus({ ...status, siteLocked: Boolean(data.siteLocked) });
      onSiteLockChanged(Boolean(data.siteLocked));
      setMessage(
        data.siteLocked
          ? 'Website password lock is now ON. Visitors must enter your password to browse.'
          : 'Website password lock is now OFF. Public visitors can explore freely.'
      );
    } catch {
      setError('Network error updating website lock.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5EEAD4]">
          <Shield className="h-4 w-4" />
          Owner & Security Controls
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Maker Protection Panel
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Only the verified maker account (<span className="font-mono text-white">{MAKER_EMAIL}</span>) can set the private website password or toggle the site lock. Passwords are never stored in browser code and nobody can read them.
        </p>
      </div>

      {!user && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-100">
            Sign in with your verified maker Google account to access owner controls.
          </p>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap cursor-pointer"
          >
            Sign In as Maker
          </button>
        </div>
      )}

      {user && !isVerifiedMaker && (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-100">
          Access restricted. You are signed in as <strong>{user.email}</strong>, which is not the authorized maker account. Only the maker can create or manage the website password.
        </div>
      )}

      {isVerifiedMaker && status && (
        <div className="space-y-6">
          {/* Status Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5">
              <div className="text-xs text-slate-400">Password status</div>
              <div className="mt-1 text-lg font-semibold text-white">
                {status.configured ? 'Configured' : 'Not set yet'}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Source: {status.source === 'env' ? 'Server Secret' : status.source === 'claimed' ? 'Hashed Claim' : 'Awaiting setup'}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5">
              <div className="text-xs text-slate-400">Website lock</div>
              <div className={`mt-1 text-lg font-semibold ${status.siteLocked ? 'text-amber-300' : 'text-emerald-300'}`}>
                {status.siteLocked ? 'Locked' : 'Public'}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {status.siteLocked ? 'Password required for visitors' : 'Open access for visitors'}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5">
              <div className="text-xs text-slate-400">Hotels / Your Bookings</div>
              <div className="mt-1 text-lg font-semibold text-white tabular-nums">
                {hotels.length} / {myBookings.length}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">Stored in Firestore</div>
            </div>
          </div>

          {/* Setup form (only when unset and ADMIN_PASSCODE env var absent) */}
          {!status.configured && !makerToken && (
            <form
              onSubmit={handleSetupMakerPassword}
              className="rounded-2xl border border-[#2DD4BF]/30 bg-[#0D1B2E] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-semibold text-white">
                <ShieldCheck className="h-5 w-5 text-[#2DD4BF]" />
                Create Your Private Website Password (One-Time Setup)
              </div>
              <p className="text-xs text-slate-300">
                Once saved, your password is encrypted with scrypt + random salt on the server and cannot be read or overwritten by anyone else. You can also override it anytime via <span className="font-mono">ADMIN_PASSCODE</span> in Settings → Secrets.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300" htmlFor="mk-pass">
                    New maker password (min 8 chars)
                  </label>
                  <input
                    id="mk-pass"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300" htmlFor="mk-confirm">
                    Confirm password
                  </label>
                  <input
                    id="mk-confirm"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableLockNow}
                  onChange={(e) => setEnableLockNow(e.target.checked)}
                  className="accent-[#14B8A6]"
                />
                Turn on Website Password Lock immediately after saving
              </label>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Private Maker Password
              </button>
            </form>
          )}

          {/* Verify form when password exists but session isn't unlocked */}
          {status.configured && !makerToken && (
            <form
              onSubmit={handleVerifyMakerPassword}
              className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-semibold text-white">
                <Lock className="h-5 w-5 text-amber-300" />
                Unlock Maker Controls
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter your maker password"
                  aria-label="Enter your maker password"
                  className="flex-1 rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !passcode}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-2 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Unlock
                </button>
              </div>
            </form>
          )}

          {/* Unlocked Controls */}
          {makerToken && (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  Maker Controls Unlocked
                </div>
                <p className="text-xs text-slate-200">
                  Toggle website-wide password protection ON or OFF anytime. Your session token stays only in memory.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleToggleSiteLock}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  status.siteLocked
                    ? 'bg-emerald-400 text-[#07111F] hover:bg-emerald-300'
                    : 'bg-amber-400 text-[#07111F] hover:bg-amber-300'
                }`}
              >
                {status.siteLocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {status.siteLocked ? 'Disable Site Lock' : 'Enable Site Lock'}
              </button>
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              {message}
            </p>
          )}

          {/* Real Payment Gateway Readiness */}
          <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold text-white">
              <CreditCard className="h-5 w-5 text-[#38BDF8]" />
              Real Payment Gateway Status
            </div>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-400/15 bg-[#07111F] p-4">
                <div className="font-semibold text-white">Razorpay (INR / UPI / Cards)</div>
                <div className={`mt-1 ${paymentConfig.razorpayConfigured ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {paymentConfig.razorpayConfigured
                    ? 'Live / Configured on server'
                    : 'Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Settings → Secrets'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-400/15 bg-[#07111F] p-4">
                <div className="font-semibold text-white">Stripe Checkout</div>
                <div className={`mt-1 ${paymentConfig.stripeConfigured ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {paymentConfig.stripeConfigured
                    ? 'Live / Configured on server'
                    : 'Add STRIPE_SECRET_KEY in Settings → Secrets'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
