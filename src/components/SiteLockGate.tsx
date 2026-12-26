import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';

interface SiteLockGateProps {
  onUnlocked: (token: string) => void;
}

export function SiteLockGate({ onUnlocked }: SiteLockGateProps) {
  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setError(data.error || 'Incorrect website password.');
        return;
      }
      onUnlocked(data.token);
    } catch {
      setError('Network error while checking password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07111F] px-4 text-[#F1F5F9]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-400/20 bg-[#0D1B2E] p-7 text-center space-y-5 shadow-2xl"
      >
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14B8A6]/15 text-[#2DD4BF]">
          <Lock className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold tracking-[0.12em] text-white">
            TRAVELVERSE
          </h1>
          <p className="mt-2 text-xs text-slate-300">
            This website is password-protected by the maker. Enter the access password to continue.
          </p>
        </div>

        <input
          type="password"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Enter access password"
          aria-label="Enter access password"
          autoFocus
          className="w-full rounded-xl border border-slate-400/20 bg-[#07111F] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
        />

        {error && <p className="text-xs text-rose-300">{error}</p>}

        <button
          type="submit"
          disabled={busy || !passcode.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Unlock Website
        </button>
      </form>
    </div>
  );
}
