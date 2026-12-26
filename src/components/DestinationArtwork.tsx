import { useEffect, useState } from 'react';
import { Compass, Landmark, Mountain, Snowflake, Sun, Trees, Waves, Building2 } from 'lucide-react';
import type { BiomeTheme } from '../types/travel';
import { fetchPlacePhoto } from '../utils/photos';

interface DestinationArtworkProps {
  src?: string;
  photoQuery?: string;
  alt: string;
  biome: BiomeTheme;
  label?: string;
  className?: string;
}

const BIOME_PALETTE: Record<
  BiomeTheme,
  { from: string; via: string; to: string; stroke: string; accent: string }
> = {
  mountain: { from: '#0B1E33', via: '#12314A', to: '#081424', stroke: '#2DD4BF', accent: '#38BDF8' },
  lake: { from: '#092030', via: '#0E3A4A', to: '#081523', stroke: '#2DD4BF', accent: '#5EEAD4' },
  coast: { from: '#0A1E38', via: '#113A5E', to: '#081426', stroke: '#38BDF8', accent: '#2DD4BF' },
  heritage: { from: '#161D2F', via: '#283047', to: '#0B1322', stroke: '#FBBF24', accent: '#2DD4BF' },
  forest: { from: '#091F26', via: '#103736', to: '#07131D', stroke: '#34D399', accent: '#2DD4BF' },
  desert: { from: '#1F1B24', via: '#3B2B2C', to: '#0E131F', stroke: '#F59E0B', accent: '#FBBF24' },
  island: { from: '#092434', via: '#0D4352', to: '#071522', stroke: '#2DD4BF', accent: '#38BDF8' },
  polar: { from: '#0D1F36', via: '#1B3A5C', to: '#081322', stroke: '#7DD3FC', accent: '#E0F2FE' },
  urban: { from: '#0C1A2E', via: '#192F4F', to: '#07101E', stroke: '#38BDF8', accent: '#2DD4BF' },
  canyon: { from: '#1D1827', via: '#362634', to: '#0C1321', stroke: '#FB923C', accent: '#38BDF8' },
};

function BiomeIcon({ biome, className }: { biome: BiomeTheme; className?: string }) {
  switch (biome) {
    case 'mountain':
      return <Mountain className={className} />;
    case 'lake':
    case 'coast':
    case 'island':
      return <Waves className={className} />;
    case 'heritage':
      return <Landmark className={className} />;
    case 'forest':
      return <Trees className={className} />;
    case 'desert':
      return <Sun className={className} />;
    case 'polar':
      return <Snowflake className={className} />;
    case 'urban':
      return <Building2 className={className} />;
    default:
      return <Compass className={className} />;
  }
}

export function DestinationArtwork({
  src,
  photoQuery,
  alt,
  biome,
  label,
  className = '',
}: DestinationArtworkProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setResolvedSrc(src);
    setFailed(false);

    if (!src && photoQuery) {
      let active = true;
      fetchPlacePhoto(photoQuery).then((url) => {
        if (active && url) {
          setResolvedSrc(url);
        }
      });
      return () => {
        active = false;
      };
    }
  }, [src, photoQuery]);

  const p = BIOME_PALETTE[biome] ?? BIOME_PALETTE.mountain;

  if (resolvedSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0D1B2E] ${className}`}>
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(145deg, ${p.from} 0%, ${p.via} 55%, ${p.to} 100%)`,
      }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-35"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${biome}`} cx="78%" cy="22%" r="60%">
            <stop offset="0%" stopColor={p.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={p.to} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill={`url(#glow-${biome})`} />
        <path
          d="M0 198 C 80 155, 160 225, 250 165 C 310 125, 355 150, 400 130 L400 260 L0 260 Z"
          fill={p.to}
          fillOpacity="0.55"
        />
        <path
          d="M0 218 C 90 185, 185 235, 285 188 C 335 164, 370 175, 400 165"
          fill="none"
          stroke={p.stroke}
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <path
          d="M0 170 C 70 130, 145 190, 235 130 C 305 84, 350 112, 400 92"
          fill="none"
          stroke={p.stroke}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="315" cy="68" r="36" fill="none" stroke={p.accent} strokeOpacity="0.16" strokeWidth="1" />
        <circle cx="315" cy="68" r="62" fill="none" stroke={p.accent} strokeOpacity="0.1" strokeWidth="1" />
      </svg>

      <div className="absolute inset-0 flex flex-col justify-between p-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#07111F]/55 text-[#5EEAD4] backdrop-blur-sm border border-white/10">
            <BiomeIcon biome={biome} className="h-4 w-4" />
          </span>
        </div>
        {label && (
          <div className="text-xs font-mono tracking-wide text-slate-200/80">
            {label}
          </div>
        )}
      </div>
    </div>
  );
}
