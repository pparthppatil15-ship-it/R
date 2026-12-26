import { useEffect, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  Check,
  Copy,
  Crown,
  Download,
  Loader2,
  Lock,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type { PlanTier, SavedTrip, TripDay } from '../types/travel';
import { FREE_SAVED_TRIPS_LIMIT } from '../utils/storage';

interface TripPlannerViewProps {
  initialDestination?: string;
  savedTrips: SavedTrip[];
  tier: PlanTier;
  onSaveTrip: (trip: SavedTrip) => boolean;
  onDeleteTrip: (id: string) => void;
  onUpgradeClick: () => void;
}

const PREF_OPTIONS = [
  'Nature & Lakes',
  'History & Heritage',
  'Local Food',
  'Adventure & Trekking',
  'Photography',
  'Relaxed Pace',
  'Hidden Gems',
  'Family Friendly',
];

export function TripPlannerView({
  initialDestination = '',
  savedTrips,
  tier,
  onSaveTrip,
  onDeleteTrip,
  onUpgradeClick,
}: TripPlannerViewProps) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState(initialDestination);
  const [startDate, setStartDate] = useState('');
  const [days, setDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [budget, setBudget] = useState('Moderate');
  const [preferences, setPreferences] = useState<string[]>(['Nature & Lakes', 'History & Heritage']);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftTrip, setDraftTrip] = useState<SavedTrip | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const isPro = tier === 'pro';

  useEffect(() => {
    if (initialDestination) {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  const togglePref = (pref: string) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setError('Please enter a destination city or country.');
      return;
    }
    setError(null);
    setGenerating(true);

    try {
      const res = await fetch('/api/ai/plan-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: origin.trim(),
          destination: destination.trim(),
          startDate,
          days,
          travellers,
          budget,
          preferences,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.plan) {
        setError(data?.error || 'Could not generate itinerary. Please try again.');
        return;
      }

      const plan = data.plan;
      setDraftTrip({
        id: `trip-${Date.now()}`,
        title: plan.title || `${days}-Day ${destination.trim()} Itinerary`,
        origin: origin.trim() || 'Flexible',
        destination: destination.trim(),
        startDate: startDate || 'Flexible',
        daysCount: days,
        travellers,
        budget,
        preferences,
        overview: plan.overview || '',
        bestApproach: plan.bestApproach || '',
        days: Array.isArray(plan.days) ? plan.days : [],
        precautions: Array.isArray(plan.precautions) ? plan.precautions : [],
        disclaimer:
          plan.disclaimer ||
          'Suggested itinerary only. No bookings, live ticket prices, or transport schedules are confirmed.',
        createdAt: new Date().toISOString(),
      });
    } catch {
      setError('Network error while generating your itinerary.');
    } finally {
      setGenerating(false);
    }
  };

  const updateStopNotes = (dayIdx: number, stopIdx: number, notes: string) => {
    if (!draftTrip) return;
    const nextDays: TripDay[] = draftTrip.days.map((d, di) =>
      di === dayIdx
        ? {
            ...d,
            stops: d.stops.map((s, si) => (si === stopIdx ? { ...s, notes } : s)),
          }
        : d
    );
    setDraftTrip({ ...draftTrip, days: nextDays });
  };

  const removeStop = (dayIdx: number, stopIdx: number) => {
    if (!draftTrip) return;
    const nextDays = draftTrip.days.map((d, di) =>
      di === dayIdx ? { ...d, stops: d.stops.filter((_, si) => si !== stopIdx) } : d
    );
    setDraftTrip({ ...draftTrip, days: nextDays });
  };

  const addCustomStop = (dayIdx: number) => {
    if (!draftTrip) return;
    const nextDays = draftTrip.days.map((d, di) =>
      di === dayIdx
        ? {
            ...d,
            stops: [
              ...d.stops,
              {
                timeSlot: 'Flexible',
                place: 'Custom stop',
                category: 'Personal note',
                notes: 'Edit notes for this stop...',
                estimatedTravel: 'Check local maps',
              },
            ],
          }
        : d
    );
    setDraftTrip({ ...draftTrip, days: nextDays });
  };

  const buildMarkdown = (trip: SavedTrip) =>
    [
      `# ${trip.title}`,
      '',
      `**Route:** ${trip.origin} → ${trip.destination}`,
      `**Duration:** ${trip.daysCount} days · **Travellers:** ${trip.travellers} · **Budget:** ${trip.budget}`,
      trip.startDate !== 'Flexible' ? `**Start Date:** ${trip.startDate}` : '',
      '',
      trip.overview,
      trip.bestApproach ? `\n> ${trip.bestApproach}` : '',
      '',
      ...trip.days.flatMap((d) => [
        `## Day ${d.dayNumber}: ${d.theme}`,
        '',
        ...d.stops.map(
          (s) =>
            `- **${s.timeSlot} — ${s.place}** (${s.category})\n  - ${s.notes}\n  - *Travel note:* ${s.estimatedTravel}`
        ),
        '',
        `**Rest break:** ${d.restBreak}`,
        '',
      ]),
      '## Travel Precautions',
      ...trip.precautions.map((p) => `- ${p}`),
      '',
      `_${trip.disclaimer}_`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

  const handleCopyText = async () => {
    if (!draftTrip) return;
    const lines = [
      draftTrip.title,
      `${draftTrip.origin} → ${draftTrip.destination} · ${draftTrip.daysCount} days · ${draftTrip.travellers} travellers · ${draftTrip.budget}`,
      '',
      draftTrip.overview,
      '',
      ...draftTrip.days.flatMap((d) => [
        `Day ${d.dayNumber}: ${d.theme}`,
        ...d.stops.map((s) => `  - [${s.timeSlot}] ${s.place}: ${s.notes}`),
        `  Rest break: ${d.restBreak}`,
        '',
      ]),
      'Precautions:',
      ...draftTrip.precautions.map((p) => `  - ${p}`),
      '',
      draftTrip.disclaimer,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleDownloadPack = () => {
    if (!draftTrip) return;
    if (!isPro) {
      onUpgradeClick();
      return;
    }
    const content = buildMarkdown(draftTrip);
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${draftTrip.destination.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${draftTrip.daysCount}d-travel-pack.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintDossier = () => {
    if (!isPro) {
      onUpgradeClick();
      return;
    }
    window.print();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          AI Trip Planner
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Build a realistic, paced, day-by-day itinerary with rest breaks and safety precautions. Edit any stop and save your plan locally. No live prices or confirmed bookings are invented.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-4 rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-origin">
              Starting city (optional)
            </label>
            <input
              id="tp-origin"
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Mumbai"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-dest">
              Destination
            </label>
            <input
              id="tp-dest"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Bhopal, Kyoto, or Zermatt"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-date">
              Travel date (optional)
            </label>
            <input
              id="tp-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-days">
                Days
              </label>
              <input
                id="tp-days"
                type="number"
                min={1}
                max={14}
                value={days}
                onChange={(e) => setDays(Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-travellers">
                Travellers
              </label>
              <input
                id="tp-travellers"
                type="number"
                min={1}
                max={20}
                value={travellers}
                onChange={(e) => setTravellers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="tp-budget">
              Budget range
            </label>
            <select
              id="tp-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
            >
              <option value="Budget">Budget-conscious</option>
              <option value="Moderate">Moderate</option>
              <option value="Comfort">Comfort</option>
              <option value="Luxury">Premium</option>
            </select>
          </div>

          <div>
            <span className="mb-2 block text-xs text-slate-300">Travel preferences</span>
            <div className="flex flex-wrap gap-1.5">
              {PREF_OPTIONS.map((p) => {
                const active = preferences.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePref(p)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2DD4BF] bg-[#14B8A6]/15 text-[#5EEAD4]'
                        : 'border-slate-400/15 bg-[#07111F] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-300" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={generating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] transition-colors hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}
            {generating ? 'Building itinerary...' : 'Generate itinerary'}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-6">
          {!draftTrip && !generating && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/50 p-10 text-center">
              <CalendarDays className="h-8 w-8 text-[#2DD4BF]" />
              <h2 className="mt-3 text-lg font-semibold text-white">Your itinerary will appear here</h2>
              <p className="mt-1 max-w-md text-sm text-slate-400">
                Enter any city worldwide or in India, choose duration and travel style, and generate a structured, editable day-by-day route.
              </p>
            </div>
          )}

          {generating && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-10 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#2DD4BF]" />
              <p className="mt-3 text-sm text-slate-300">
                Designing a balanced {days}-day route for {destination}...
              </p>
            </div>
          )}

          {draftTrip && !generating && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-white">{draftTrip.title}</h2>
                    <p className="mt-1 text-xs text-slate-400 tabular-nums">
                      {draftTrip.origin} → {draftTrip.destination} · {draftTrip.daysCount} days ·{' '}
                      {draftTrip.travellers} travellers · {draftTrip.budget}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0 print:hidden">
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#2DD4BF]/50 cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPack}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isPro
                          ? 'border-amber-400/40 bg-amber-500/10 text-amber-200 hover:border-amber-300'
                          : 'border-slate-400/20 text-slate-300 hover:border-amber-400/40 hover:text-amber-200'
                      }`}
                    >
                      {isPro ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5 text-amber-300" />}
                      Download .md
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintDossier}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isPro
                          ? 'border-amber-400/40 bg-amber-500/10 text-amber-200 hover:border-amber-300'
                          : 'border-slate-400/20 text-slate-300 hover:border-amber-400/40 hover:text-amber-200'
                      }`}
                    >
                      {isPro ? <Printer className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5 text-amber-300" />}
                      Print dossier
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const ok = onSaveTrip(draftTrip);
                        if (ok) {
                          setLimitHit(false);
                          setSavedToast(true);
                          setTimeout(() => setSavedToast(false), 2500);
                        } else {
                          setLimitHit(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6] px-3.5 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {savedToast ? 'Saved!' : 'Save trip'}
                    </button>
                  </div>
                </div>
                {limitHit && !isPro && (
                  <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-xs text-amber-100 sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      Free plan allows up to {FREE_SAVED_TRIPS_LIMIT} saved trips. Upgrade to Pro for unlimited itineraries & printable travel packs.
                    </span>
                    <button
                      type="button"
                      onClick={onUpgradeClick}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-[#07111F] hover:bg-amber-300 whitespace-nowrap cursor-pointer"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      Upgrade ₹100/mo
                    </button>
                  </div>
                )}
                <p className="mt-4 text-sm leading-relaxed text-slate-300">{draftTrip.overview}</p>
                {draftTrip.bestApproach && (
                  <p className="mt-2 text-xs text-[#5EEAD4]">{draftTrip.bestApproach}</p>
                )}
              </div>

              {draftTrip.days.map((day, dIdx) => (
                <section
                  key={day.dayNumber}
                  className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-[#2DD4BF] tabular-nums">
                        Day 0{day.dayNumber}
                      </div>
                      <h3 className="text-lg font-semibold text-white">{day.theme}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => addCustomStop(dIdx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-400/20 px-2.5 py-1.5 text-xs text-slate-300 hover:border-[#2DD4BF]/50 hover:text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add stop
                    </button>
                  </div>

                  <div className="space-y-3">
                    {day.stops.map((stop, sIdx) => (
                      <div
                        key={`${day.dayNumber}-${sIdx}`}
                        className="rounded-xl border border-slate-400/10 bg-[#07111F]/65 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs text-[#5EEAD4]">
                              {stop.timeSlot}
                              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                                ·
                              </span>
                              <span className="text-slate-400">{stop.category}</span>
                            </div>
                            <h4 className="mt-0.5 font-semibold text-white">{stop.place}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeStop(dIdx, sIdx)}
                            aria-label={`Remove ${stop.place}`}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <textarea
                          value={stop.notes}
                          onChange={(e) => updateStopNotes(dIdx, sIdx, e.target.value)}
                          rows={2}
                          aria-label={`Edit notes for ${stop.place}`}
                          className="mt-2 w-full rounded-lg border border-transparent bg-transparent text-xs leading-relaxed text-slate-300 focus:border-slate-400/25 focus:bg-[#0D1B2E] focus:p-2 focus:outline-none"
                        />
                        <div className="mt-1 text-[11px] text-slate-400">
                          Travel note: {stop.estimatedTravel}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-400/10 pt-3 text-xs text-slate-300">
                    <span className="font-medium text-white">Rest break: </span>
                    {day.restBreak}
                  </div>
                </section>
              ))}

              <section className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                  <ShieldAlert className="h-4 w-4" />
                  Travel Precautions
                </div>
                <ul className="mt-2.5 space-y-1 text-xs text-slate-200 list-disc pl-5">
                  {draftTrip.precautions.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] text-slate-300">{draftTrip.disclaimer}</p>
              </section>
            </div>
          )}

          {/* Saved Trips */}
          {savedTrips.length > 0 && (
            <section className="space-y-3 pt-4 print:hidden">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">Saved Trips</h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {isPro ? `${savedTrips.length} saved · Unlimited` : `${savedTrips.length} / ${FREE_SAVED_TRIPS_LIMIT} Free slots`}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {savedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1B2E] p-4"
                  >
                    <button
                      type="button"
                      onClick={() => setDraftTrip(trip)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="truncate font-semibold text-white hover:text-[#5EEAD4]">
                        {trip.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
                        {trip.daysCount} days · {trip.travellers} travellers · {trip.budget}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTrip(trip.id)}
                      aria-label={`Delete ${trip.title}`}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
