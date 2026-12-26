import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { INDIA_STATES_AND_UTS } from '../data/indiaStates';
import type { Destination, IndiaStateProfile } from '../types/travel';
import { DestinationCard } from './DestinationCard';

interface IndiaExploreViewProps {
  indiaDestinations: Destination[];
  savedIds: Set<string>;
  onToggleSave: (dest: Destination) => void;
  onOpenDestination: (dest: Destination) => void;
  onOpenVideo: (placeName: string, subtitle?: string) => void;
  onDiscoverCity: (query: string) => void;
}

const REGIONS = ['All', 'North', 'Central', 'West', 'South', 'East', 'Northeast', 'Islands'] as const;

export function IndiaExploreView({
  indiaDestinations,
  savedIds,
  onToggleSave,
  onOpenDestination,
  onOpenVideo,
  onDiscoverCity,
}: IndiaExploreViewProps) {
  const [region, setRegion] = useState<string>('All');
  const [query, setQuery] = useState('');

  const filteredStates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDIA_STATES_AND_UTS.filter((s) => {
      if (region !== 'All' && s.region !== region) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.capital.toLowerCase().includes(q) ||
        s.highlightCities.some((c) => c.toLowerCase().includes(q)) ||
        s.signaturePlaces.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [region, query]);

  const handleStateClick = (state: IndiaStateProfile) => {
    const matched = indiaDestinations.find(
      (d) =>
        d.stateOrRegion.toLowerCase() === state.name.toLowerCase() ||
        state.highlightCities.some((c) => c.toLowerCase() === d.name.toLowerCase())
    );
    if (matched) {
      onOpenDestination(matched);
    } else {
      onDiscoverCity(`${state.highlightCities[0]}, ${state.name}, India`);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <section className="rounded-3xl border border-slate-400/15 bg-gradient-to-br from-[#0D1B2E] via-[#10253E] to-[#081523] p-8 sm:p-10">
        <div className="text-xs font-medium text-amber-300">
          India Atlas · 28 States & 8 Union Territories
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Explore India Region by Region
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          From Bhopal’s lakes, Bhimbetka, and Sanchi Stupa to Ladakh’s high glacial basins, Kerala backwaters, Rajasthan forts, and Northeast eco valleys. Select any state or union territory to open city-wise guides.
        </p>
      </section>

      {/* Curated Indian Destinations */}
      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-white">Featured India Guides</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {indiaDestinations.map((d) => (
            <DestinationCard
              key={d.id}
              destination={d}
              isSaved={savedIds.has(d.id)}
              onToggleSave={onToggleSave}
              onOpen={onOpenDestination}
              onOpenVideo={onOpenVideo}
            />
          ))}
        </div>
      </section>

      {/* Complete 28 States + 8 UTs directory */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">All 28 States & 8 Union Territories</h2>
            <p className="mt-1 text-sm text-slate-400">
              Click any state, union territory, or highlight city to explore five recommended attractions.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search state, city, or place..."
              className="w-full rounded-xl border border-slate-400/20 bg-[#0D1B2E] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                region === r
                  ? 'bg-amber-400 text-[#07111F] font-semibold'
                  : 'border border-slate-400/15 bg-[#0D1B2E] text-slate-300 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStates.map((st) => (
            <article
              key={st.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {st.region} · {st.kind}
                  </span>
                  <span className="truncate max-w-[120px]">Capital: {st.capital}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleStateClick(st)}
                  className="mt-1.5 flex w-full items-center justify-between gap-2 text-left cursor-pointer group"
                >
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#5EEAD4]">
                    {st.name}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-[#2DD4BF]" />
                </button>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{st.summary}</p>
              </div>

              <div className="mt-4 border-t border-slate-400/10 pt-3">
                <div className="text-[11px] text-slate-400 mb-1.5">Explore cities:</div>
                <div className="flex flex-wrap gap-1.5">
                  {st.highlightCities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        const curated = indiaDestinations.find(
                          (d) => d.name.toLowerCase() === city.toLowerCase()
                        );
                        if (curated) onOpenDestination(curated);
                        else onDiscoverCity(`${city}, ${st.name}, India`);
                      }}
                      className="rounded-md bg-[#07111F] px-2.5 py-1 text-xs text-[#5EEAD4] hover:bg-[#14B8A6]/20 cursor-pointer"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
