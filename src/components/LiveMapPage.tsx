import { useState } from 'react';
import { ExternalLink, Loader2, LocateFixed, MapPin, Navigation, Search } from 'lucide-react';
import type { Destination } from '../types/travel';
import { InteractiveMap } from './InteractiveMap';
import { SafeMarkdown } from './SafeMarkdown';

interface LiveMapPageProps {
  destinations: Destination[];
  onOpenDestination: (dest: Destination) => void;
}

interface GroundedPlace {
  name?: string;
  url: string;
}

export function LiveMapPage({ destinations, onOpenDestination }: LiveMapPageProps) {
  const [regionFilter, setRegionFilter] = useState<'all' | 'india' | 'international'>('all');
  const [searchText, setSearchText] = useState('');
  const [center, setCenter] = useState<{ lat: number; lng: number }>({ lat: 24, lng: 35 });
  const [zoom, setZoom] = useState(2);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyText, setNearbyText] = useState<string | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<GroundedPlace[]>([]);
  const [nearbyError, setNearbyError] = useState<string | null>(null);

  const visibleDestinations = destinations.filter((d) => {
    if (regionFilter === 'india' && !d.isIndia) return false;
    if (regionFilter === 'international' && d.isIndia) return false;
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.stateOrRegion.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const fetchNearbyGrounded = async (lat: number, lng: number, query?: string) => {
    setNearbyLoading(true);
    setNearbyError(null);
    try {
      const res = await fetch('/api/ai/nearby-places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng, query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNearbyError(data?.error || 'Could not load nearby places.');
        return;
      }
      setNearbyText(data.text || '');
      setNearbyPlaces(Array.isArray(data.places) ? data.places : []);
    } catch {
      setNearbyError('Unable to fetch nearby places right now.');
    } finally {
      setNearbyLoading(false);
    }
  };

  // Strict explicit-consent one-shot geolocation (never continuous tracking!)
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported in this browser. Search any city manually.');
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setCenter(coords);
        setZoom(11);
        setLocating(false);
        void fetchNearbyGrounded(coords.lat, coords.lng);
      },
      () => {
        setLocating(false);
        setLocationError(
          'Location permission was denied or unavailable. You can still search any city or country manually below.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Live Map</h1>
          <p className="mt-1 text-sm text-slate-300">
            Explore destination markers worldwide, request your location once for nearby highlights, or open turn-by-turn directions in Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-400/15 bg-[#0D1B2E] p-1">
            {(['all', 'india', 'international'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  regionFilter === tab
                    ? 'bg-[#14B8A6] text-[#07111F] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6] px-3.5 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
            {locating ? 'Locating...' : 'Find nearby places'}
          </button>
        </div>
      </div>

      {locationError && (
        <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {locationError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          <InteractiveMap
            destinations={visibleDestinations}
            center={center}
            zoom={zoom}
            heightClass="h-[520px]"
            userLocation={userLocation}
            onSelectDestination={onOpenDestination}
            onRequestLocation={handleLocateMe}
            locating={locating}
            showSetupNotice={true}
          />

          {(nearbyLoading || nearbyText || nearbyError) && (
            <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Nearby Grounded Places</h2>
              {nearbyLoading && (
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin text-[#2DD4BF]" />
                  Finding nearby places via Google Maps grounding...
                </div>
              )}
              {nearbyError && <p className="text-xs text-rose-300">{nearbyError}</p>}
              {nearbyText && <SafeMarkdown text={nearbyText} />}
              {nearbyPlaces.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2 pt-2">
                  {nearbyPlaces.map((p) => (
                    <a
                      key={p.url}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-400/15 bg-[#07111F]/70 px-3 py-2 text-xs text-[#5EEAD4] hover:border-[#2DD4BF]/50"
                    >
                      <span className="truncate">{p.name || 'View on Google Maps'}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter map destinations..."
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div className="max-h-[450px] overflow-y-auto space-y-2 pr-1">
            {visibleDestinations.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-slate-400/10 bg-[#07111F]/65 p-3 hover:border-[#2DD4BF]/35 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCenter({ lat: d.lat, lng: d.lng });
                      setZoom(9);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="truncate text-sm font-semibold text-white">{d.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {d.stateOrRegion} · {d.country}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fetchNearbyGrounded(d.lat, d.lng, `best tourist attractions and viewpoints near ${d.name}`)}
                    title="Find nearby places via Maps grounding"
                    className="text-[#5EEAD4] hover:text-white text-[11px] shrink-0 cursor-pointer"
                  >
                    Nearby
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenDestination(d)}
                    className="inline-flex items-center gap-1 text-[#2DD4BF] hover:underline cursor-pointer"
                  >
                    <MapPin className="h-3 w-3" />
                    Guide
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      `${d.lat},${d.lng}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                  >
                    <Navigation className="h-3 w-3" />
                    Directions
                  </a>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
