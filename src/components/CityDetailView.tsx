import {
  ArrowLeft,
  Calendar,
  Compass,
  Download,
  ExternalLink,
  Globe,
  Heart,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  Navigation,
  Trees,
  Utensils,
  Video,
  WifiOff,
} from 'lucide-react';
import type { Destination, PlanTier, UserReview } from '../types/travel';
import { DestinationArtwork } from './DestinationArtwork';
import { InteractiveMap } from './InteractiveMap';
import { ReviewsSection } from './ReviewsSection';
import { SafetySection } from './SafetySection';

interface CityDetailViewProps {
  destination: Destination;
  isSaved: boolean;
  isOfflineCached: boolean;
  tier: PlanTier;
  reviews: UserReview[];
  onBack: () => void;
  onToggleSave: (dest: Destination) => void;
  onToggleOffline: (dest: Destination) => void;
  onUpgradeClick: () => void;
  onOpenVideo: (placeName: string, subtitle?: string) => void;
  onPlanTripTo: (destinationName: string) => void;
  onAskAI: (contextLabel: string) => void;
  onAddReview: (review: Omit<UserReview, 'id' | 'createdAt'>) => void;
  onDeleteReview: (reviewId: string) => void;
  onLoadLiveGuide?: (query: string) => void;
  loadingLiveGuide?: boolean;
}

export function CityDetailView({
  destination,
  isSaved,
  isOfflineCached,
  tier,
  reviews,
  onBack,
  onToggleSave,
  onToggleOffline,
  onUpgradeClick,
  onOpenVideo,
  onPlanTripTo,
  onAskAI,
  onAddReview,
  onDeleteReview,
  onLoadLiveGuide,
  loadingLiveGuide = false,
}: CityDetailViewProps) {
  const isPro = tier === 'pro';

  const attractionPoints = destination.recommendedAttractions
    .filter((a) => typeof a.lat === 'number' && typeof a.lng === 'number')
    .map((a, idx) => ({
      id: `${destination.id}-att-${idx}`,
      name: a.name,
      subtitle: a.type,
      lat: a.lat!,
      lng: a.lng!,
    }));

  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${destination.name} ${destination.country}`
  )}`;

  const downloadEmergencySheet = () => {
    const content = [
      `TRAVELVERSE PRO — Safety & Emergency Reference Sheet`,
      `Destination: ${destination.name}, ${destination.stateOrRegion}, ${destination.country}`,
      `Coordinates: ${destination.lat.toFixed(4)}, ${destination.lng.toFixed(4)}`,
      `Safety Level: ${destination.safety.level.toUpperCase()}`,
      `Source: ${destination.safety.sourceLabel}`,
      `Last Updated: ${destination.safety.lastUpdated}`,
      ``,
      `Emergency Contacts:`,
      `${destination.safety.emergencyInfo}`,
      ``,
      `Advisory Summary:`,
      `${destination.safety.summary}`,
      ``,
      `Key Warnings:`,
      ...destination.safety.warnings.map((w) => `- ${w}`),
      ``,
      `Note: Always verify live conditions with official local authorities before travelling.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${destination.id}-safety-sheet.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#5EEAD4] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to exploration
      </button>

      {/* Hero split with real photograph */}
      <div className="grid gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-400/15">
          <DestinationArtwork
            src={destination.image}
            photoQuery={`${destination.name} ${destination.country}`}
            alt={`${destination.name}, ${destination.country}`}
            biome={destination.biome}
            label={`${destination.lat.toFixed(3)}°, ${destination.lng.toFixed(3)}°`}
            className="h-full min-h-[280px] w-full aspect-[16/10]"
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 sm:p-8">
          <div>
            <div className="text-xs font-medium text-[#5EEAD4]">
              {destination.stateOrRegion}
              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                ·
              </span>
              {destination.country}
              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                ·
              </span>
              {destination.continent}
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {destination.name}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {destination.summary}
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-slate-300">
              <Calendar className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <span>Typical season: {destination.bestSeason}</span>
            </div>

            {destination.isWebGenerated && (
              <p className="mt-3 text-xs text-[#5EEAD4]/90">
                Discovered live via web-grounded search. Confirm timings, fees, and local notices officially before visiting.
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSave(destination)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                    : 'border-slate-400/20 bg-[#07111F] text-slate-100 hover:border-rose-400/40 hover:text-rose-200'
                }`}
              >
                <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                {isSaved ? 'Saved' : 'Save place'}
              </button>

              <button
                type="button"
                onClick={() => onOpenVideo(`${destination.name} ${destination.country}`, 'Travel guide videos')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-400/20 bg-[#07111F] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] whitespace-nowrap cursor-pointer"
              >
                <Video className="h-4 w-4" />
                Watch videos
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onPlanTripTo(destination.name)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] transition-colors hover:bg-[#2DD4BF] whitespace-nowrap cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                Plan itinerary
              </button>
              <button
                type="button"
                onClick={() => onAskAI(`${destination.name}, ${destination.country}`)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#2DD4BF]/35 px-4 py-2.5 text-sm font-medium text-[#5EEAD4] transition-colors hover:bg-[#14B8A6]/10 whitespace-nowrap cursor-pointer"
              >
                Ask AI guide
              </button>
            </div>

            {/* Pro tools strip */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => (isPro ? onToggleOffline(destination) : onUpgradeClick())}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isPro && isOfflineCached
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-400/15 bg-[#07111F]/60 text-slate-300 hover:border-[#2DD4BF]/40 hover:text-white'
                }`}
              >
                {isPro ? <WifiOff className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5 text-amber-300" />}
                {isPro ? (isOfflineCached ? 'Offline saved' : 'Save offline') : 'Offline (Pro)'}
              </button>
              <button
                type="button"
                onClick={() => (isPro ? downloadEmergencySheet() : onUpgradeClick())}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#07111F]/60 px-2.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-[#2DD4BF]/40 hover:text-white whitespace-nowrap cursor-pointer"
              >
                {isPro ? <Download className="h-3.5 w-3.5 text-[#5EEAD4]" /> : <Lock className="h-3.5 w-3.5 text-amber-300" />}
                {isPro ? 'Safety sheet' : 'Safety PDF (Pro)'}
              </button>
            </div>
            {onLoadLiveGuide && destination.id.startsWith('wcity-') && (
              <button
                type="button"
                disabled={loadingLiveGuide}
                onClick={() => onLoadLiveGuide(`${destination.name}, ${destination.country}`)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-2 text-xs font-medium text-[#7DD3FC] transition-colors hover:bg-[#38BDF8]/20 disabled:opacity-60 cursor-pointer"
              >
                {loadingLiveGuide ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                {loadingLiveGuide
                  ? 'Loading full live guide & safety info...'
                  : 'Load Full Live Web Guide, Food & Safety Info'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Safety & Travel Conditions */}
      <SafetySection destinationName={`${destination.name}, ${destination.country}`} initialSafety={destination.safety} />

      {/* Five Recommended Places WITH PHOTOS */}
      <section aria-labelledby="recommended-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 id="recommended-heading" className="text-2xl font-semibold text-white">
              Five Recommended Places in {destination.name}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Curated landmarks, nature reserves, and cultural highlights with real location photos — without invented rankings or prices.
            </p>
          </div>
          <a
            href={googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#5EEAD4] hover:underline whitespace-nowrap shrink-0"
          >
            <Navigation className="h-3.5 w-3.5" />
            Open in Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {destination.recommendedAttractions.slice(0, 5).map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E]"
            >
              <DestinationArtwork
                photoQuery={`${item.name} ${destination.name}`}
                alt={item.name}
                biome={destination.biome}
                label={`0${idx + 1} · ${item.type}`}
                className="aspect-[16/10] w-full"
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono text-[#2DD4BF] tabular-nums">0{idx + 1}</span>
                    <span>{item.type}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">{item.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>
                  {item.highlight && (
                    <p className="mt-2 text-xs text-slate-400">{item.highlight}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-400/10 pt-3 text-xs">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${item.name} ${destination.name} ${destination.country}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#5EEAD4] hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Directions
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenVideo(`${item.name} ${destination.name}`, item.type)}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <Video className="h-3.5 w-3.5" />
                    Videos
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Nature & History dual lists */}
      {(destination.natureSpots.length > 0 || destination.historicalSpots.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {destination.natureSpots.length > 0 && (
            <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
              <div className="flex items-center gap-2.5">
                <Trees className="h-5 w-5 text-emerald-300" />
                <h2 className="text-xl font-semibold text-white">Nature Spots</h2>
              </div>
              <ul className="mt-4 divide-y divide-slate-400/10">
                {destination.natureSpots.slice(0, 5).map((spot, idx) => (
                  <li key={`${spot.name}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-white">{spot.name}</span>
                      <span className="text-xs text-slate-400 shrink-0">{spot.type}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{spot.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {destination.historicalSpots.length > 0 && (
            <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
              <div className="flex items-center gap-2.5">
                <Landmark className="h-5 w-5 text-amber-300" />
                <h2 className="text-xl font-semibold text-white">Historical Attractions</h2>
              </div>
              <ul className="mt-4 divide-y divide-slate-400/10">
                {destination.historicalSpots.slice(0, 5).map((spot, idx) => (
                  <li key={`${spot.name}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-white">{spot.name}</span>
                      <span className="text-xs text-slate-400 shrink-0">{spot.type}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{spot.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Interactive map */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Location & Interactive Map</h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {destination.lat.toFixed(4)}°, {destination.lng.toFixed(4)}°
          </span>
        </div>
        <InteractiveMap
          destinations={[destination]}
          extraPoints={attractionPoints}
          center={{ lat: destination.lat, lng: destination.lng }}
          zoom={10}
          heightClass="h-[380px]"
          showSetupNotice={true}
        />
      </section>

      {/* Food, Culture & Tips */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Utensils className="h-4 w-4 text-[#2DD4BF]" />
            Local Food
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300 list-disc pl-5">
            {destination.localFood.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
          <h3 className="text-base font-semibold text-white">Culture & Etiquette</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {destination.cultureNotes}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
          <h3 className="text-base font-semibold text-white">Travel Tips</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300 list-disc pl-5">
            {destination.travelTips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </section>
      </div>

      {destination.sourceAttribution && destination.sourceAttribution.length > 0 && (
        <section className="rounded-xl border border-slate-400/15 bg-[#0D1B2E]/60 px-5 py-4 text-xs">
          <div className="font-medium text-slate-200 mb-2">Web sources used for this guide</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {destination.sourceAttribution.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#5EEAD4] hover:underline"
              >
                <span className="max-w-[240px] truncate">{s.title || s.url}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      )}

      <ReviewsSection
        destinationId={destination.id}
        destinationName={destination.name}
        reviews={reviews}
        onAddReview={onAddReview}
        onDeleteReview={onDeleteReview}
      />
    </div>
  );
}
