import { AlertTriangle, ArrowUpRight, Heart, ShieldAlert, ShieldCheck, Video } from 'lucide-react';
import type { Destination, SafetyLevel } from '../types/travel';
import { DestinationArtwork } from './DestinationArtwork';

interface DestinationCardProps {
  destination: Destination;
  isSaved: boolean;
  onToggleSave: (dest: Destination) => void;
  onOpen: (dest: Destination) => void;
  onOpenVideo: (placeName: string, subtitle?: string) => void;
}

const SAFETY_SHORT: Record<SafetyLevel, { label: string; color: string; Icon: typeof ShieldCheck }> = {
  green: { label: 'Precautions', color: 'text-emerald-300', Icon: ShieldCheck },
  yellow: { label: 'Caution', color: 'text-amber-300', Icon: AlertTriangle },
  orange: { label: 'Elevated risk', color: 'text-orange-300', Icon: ShieldAlert },
  red: { label: 'Severe warning', color: 'text-rose-300', Icon: ShieldAlert },
};

export function DestinationCard({
  destination,
  isSaved,
  onToggleSave,
  onOpen,
  onOpenVideo,
}: DestinationCardProps) {
  const s = SAFETY_SHORT[destination.safety.level] ?? SAFETY_SHORT.yellow;
  const SIcon = s.Icon;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#2DD4BF]/35">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(destination)}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] cursor-pointer"
          aria-label={`Explore ${destination.name}, ${destination.country}`}
        >
          <DestinationArtwork
            src={destination.image}
            photoQuery={`${destination.name} ${destination.country}`}
            alt={`${destination.name}, ${destination.country}`}
            biome={destination.biome}
            label={`${destination.lat.toFixed(2)}°, ${destination.lng.toFixed(2)}°`}
            className="aspect-[4/3] w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07111F]/80 via-[#07111F]/15 to-transparent" />
        </button>

        {/* Functional media & save controls */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenVideo(`${destination.name} ${destination.country}`, 'Travel guide videos');
            }}
            aria-label={`Watch travel guide videos for ${destination.name}`}
            title="Watch YouTube travel guide"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#07111F]/75 text-slate-200 backdrop-blur-sm transition-colors hover:bg-[#07111F] hover:text-[#2DD4BF] cursor-pointer"
          >
            <Video className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(destination);
            }}
            aria-label={isSaved ? `Remove ${destination.name} from saved places` : `Save ${destination.name}`}
            title={isSaved ? 'Saved' : 'Save place'}
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#07111F]/75 backdrop-blur-sm transition-colors hover:bg-[#07111F] cursor-pointer ${
              isSaved ? 'text-rose-400' : 'text-slate-200 hover:text-rose-300'
            }`}
          >
            <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Bottom-left coordinate/region text over measured scrim */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div className="text-xs font-medium text-slate-200/95">
            {destination.country}
            <span aria-hidden="true" className="mx-1.5 text-slate-400">
              ·
            </span>
            {destination.continent}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <button
          type="button"
          onClick={() => onOpen(destination)}
          className="text-left focus:outline-none cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold text-white transition-colors group-hover:text-[#5EEAD4]">
              {destination.name}
            </h3>
            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-[#2DD4BF]" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {destination.stateOrRegion}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {destination.recommendedAttractions.length} recommended spots
          </p>
        </button>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-300">
          {destination.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-400/10 pt-4 mt-4 text-xs">
          <span className={`inline-flex items-center gap-1.5 font-medium ${s.color}`}>
            <SIcon className="h-3.5 w-3.5" />
            {s.label}
          </span>
          <span className="truncate text-slate-400">
            {destination.tags.slice(0, 2).join(' · ')}
          </span>
        </div>
      </div>
    </article>
  );
}
