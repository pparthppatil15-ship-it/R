import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import type { SafetyAdvisory, SafetyLevel } from '../types/travel';

interface SafetySectionProps {
  destinationName: string;
  initialSafety: SafetyAdvisory;
}

const LEVEL_META: Record<
  SafetyLevel,
  {
    label: string;
    subtitle: string;
    textColor: string;
    borderColor: string;
    bgColor: string;
    icon: typeof ShieldCheck;
  }
> = {
  green: {
    label: 'Green — General precautions',
    subtitle: 'Standard travel awareness recommended',
    textColor: 'text-emerald-300',
    borderColor: 'border-emerald-400/25',
    bgColor: 'bg-emerald-500/10',
    icon: ShieldCheck,
  },
  yellow: {
    label: 'Yellow — Caution required',
    subtitle: 'Regional, weather, or terrain hazards noted',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-400/30',
    bgColor: 'bg-amber-500/10',
    icon: AlertTriangle,
  },
  orange: {
    label: 'Orange — Significant travel risks',
    subtitle: 'Careful preparation and official checks required',
    textColor: 'text-orange-300',
    borderColor: 'border-orange-400/30',
    bgColor: 'bg-orange-500/10',
    icon: ShieldAlert,
  },
  red: {
    label: 'Red — Official severe warning',
    subtitle: 'Consult official government travel advisories',
    textColor: 'text-rose-300',
    borderColor: 'border-rose-400/35',
    bgColor: 'bg-rose-500/10',
    icon: ShieldX,
  },
};

export function SafetySection({ destinationName, initialSafety }: SafetySectionProps) {
  const [safety, setSafety] = useState<SafetyAdvisory>(initialSafety);
  const [sources, setSources] = useState<Array<{ url: string; title?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const level: SafetyLevel = safety.level in LEVEL_META ? safety.level : 'yellow';
  const meta = LEVEL_META[level];
  const Icon = meta.icon;

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination: destinationName }),
      });
      const data = await res.json();
      if (!res.ok || !data?.safety) {
        setError(data?.error || 'Could not retrieve current advisories. Check official local sources.');
        return;
      }
      const incoming = data.safety;
      const validLevels: SafetyLevel[] = ['green', 'yellow', 'orange', 'red'];
      const nextLevel: SafetyLevel = validLevels.includes(incoming.level) ? incoming.level : 'yellow';
      setSafety({
        level: nextLevel,
        summary:
          incoming.summary ||
          'Current safety information not verified. Check official local advisories before travelling.',
        warnings: Array.isArray(incoming.categories)
          ? incoming.categories.map((c: { area?: string; note?: string }) => `${c.area}: ${c.note}`)
          : safety.warnings,
        categories: Array.isArray(incoming.categories) ? incoming.categories : safety.categories,
        emergencyInfo: incoming.emergencyInfo || safety.emergencyInfo,
        sourceLabel: incoming.sourceName || 'Live web search advisory',
        lastUpdated: incoming.lastUpdated || new Date().toISOString().slice(0, 10),
        verified: Boolean(incoming.verified && data.sources?.length > 0),
      });
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setError('Unable to connect to safety verification service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="safety-heading"
      className={`rounded-2xl border p-6 ${meta.borderColor} ${meta.bgColor}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#07111F]/65 ${meta.textColor}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 id="safety-heading" className="text-lg font-semibold text-white">
              Safety and Travel Conditions
            </h2>
            <p className={`mt-0.5 text-sm font-medium ${meta.textColor}`}>
              {meta.label}
              <span className="text-slate-400 font-normal"> · {meta.subtitle}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#07111F]/70 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {loading ? 'Checking advisories...' : 'Check live advisories'}
        </button>
      </div>

      {!safety.verified && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#07111F]/55 px-3.5 py-2.5 text-xs text-slate-200">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
          <span>
            Current safety information not verified. Check official local advisories before travelling.
          </span>
        </div>
      )}

      {error && (
        <p className="mt-3 text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}

      <p className="mt-4 text-sm leading-relaxed text-slate-200">{safety.summary}</p>

      {safety.categories && safety.categories.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {safety.categories.map((cat) => (
            <div
              key={cat.area}
              className="rounded-xl border border-white/10 bg-[#07111F]/45 px-4 py-3"
            >
              <div className="text-xs font-semibold text-white">{cat.area}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{cat.note}</p>
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-4 space-y-1.5 text-sm text-slate-200 list-disc pl-5">
          {safety.warnings.map((w, idx) => (
            <li key={idx} className="leading-relaxed">
              {w}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4 text-xs text-slate-300 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <span className="font-medium text-white">Emergency info: </span>
          <span>{safety.emergencyInfo}</span>
        </div>
        <div className="font-mono text-[11px] text-slate-400 tabular-nums">
          Source: {safety.sourceLabel} · Updated {safety.lastUpdated}
        </div>
      </div>

      {sources.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="text-slate-400">Web references:</span>
          {sources.slice(0, 4).map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#5EEAD4] hover:underline"
            >
              <span className="max-w-[180px] truncate">{s.title || s.url}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
