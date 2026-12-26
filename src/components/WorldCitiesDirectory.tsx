import { useMemo, useState } from 'react';
import { Globe, MapPin, Search, Sparkles } from 'lucide-react';
import {
  ALL_WORLD_CITIES,
  CURATED_CITIES_WITH_SPOTS_COUNT,
  WORLD_CITY_REGIONS,
  type WorldCityRegionFilter,
} from '../data/worldCities';
import type { WorldCityEntry } from '../types/travel';

interface WorldCitiesDirectoryProps {
  onSelectCity: (city: WorldCityEntry) => void;
  onDiscoverLive: (query: string) => void;
  initialRegion?: WorldCityRegionFilter;
}

const PAGE_SIZE = 48;

export function WorldCitiesDirectory({
  onSelectCity,
  onDiscoverLive,
  initialRegion = 'All',
}: WorldCitiesDirectoryProps) {
  const [region, setRegion] = useState<WorldCityRegionFilter>(initialRegion);
  const [search, setSearch] = useState('');
  const [onlyWithSpots, setOnlyWithSpots] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = ALL_WORLD_CITIES.filter((city) => {
      if (region !== 'All' && city.region !== region) return false;
      if (onlyWithSpots && city.topPlaces.length === 0) return false;
      if (!q) return true;
      return (
        city.name.toLowerCase().includes(q) ||
        city.country.toLowerCase().includes(q) ||
        city.region.toLowerCase().includes(q) ||
        city.topPlaces.some((p) => p.toLowerCase().includes(q))
      );
    });

    // Always float cities with pre-loaded 3–5 local tourist places to the top
    return [...list].sort((a, b) => {
      const aHas = a.topPlaces.length > 0 ? 0 : 1;
      const bHas = b.topPlaces.length > 0 ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return 0;
    });
  }, [region, search, onlyWithSpots]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const handleRegionChange = (next: WorldCityRegionFilter) => {
    setRegion(next);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="space-y-6" aria-labelledby="global-cities-directory-heading">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="global-cities-directory-heading"
            className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            Global Cities Directory — {ALL_WORLD_CITIES.length.toLocaleString()} Cities
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Browse every major global, South Asian, Middle Eastern, Southeast Asian, East Asian, Central Asian, European, African, Americas, and Oceania city. {CURATED_CITIES_WITH_SPOTS_COUNT} major hubs open instantly with 3–5 famous local places; every other city loads 5 live places on click.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search city, country, or landmark..."
              aria-label="Search city, country, or landmark"
              className="w-full rounded-xl border border-slate-400/20 bg-[#0D1B2E] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setOnlyWithSpots((prev) => !prev);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              onlyWithSpots
                ? 'border-[#2DD4BF]/60 bg-[#14B8A6]/20 text-[#5EEAD4]'
                : 'border-slate-400/20 bg-[#0D1B2E] text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Instant Top 3–5 Ready ({CURATED_CITIES_WITH_SPOTS_COUNT})
          </button>
        </div>
      </div>

      {/* Region filter bar */}
      <div className="flex flex-wrap gap-2">
        {WORLD_CITY_REGIONS.map((item) => {
          const count =
            item === 'All'
              ? ALL_WORLD_CITIES.length
              : ALL_WORLD_CITIES.filter((c) => c.region === item).length;
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleRegionChange(item)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                region === item
                  ? 'bg-[#14B8A6] text-[#07111F] font-semibold'
                  : 'border border-slate-400/15 bg-[#0D1B2E] text-slate-300 hover:text-white'
              }`}
            >
              {item} ({count})
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Showing {visible.length.toLocaleString()} of {filtered.length.toLocaleString()} matching cities
        </span>
        {search.trim() && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setVisibleCount(PAGE_SIZE);
            }}
            className="text-[#5EEAD4] hover:underline cursor-pointer"
          >
            Clear filter
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/60 p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">
            No city in this directory matched “{search}”.
          </p>
          <button
            type="button"
            onClick={() => onDiscoverLive(search.trim())}
            className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" />
            Search “{search.trim()}” live via web search
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelectCity(city)}
                className="group flex h-full flex-col justify-between rounded-xl border border-slate-400/15 bg-[#0D1B2E] p-4 text-left transition-colors hover:border-[#2DD4BF]/50 hover:bg-[#11223A] cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-white group-hover:text-[#5EEAD4]">
                        {city.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {city.country} · {city.region}
                      </p>
                    </div>
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2DD4BF]/80" />
                  </div>

                  {city.topPlaces.length > 0 ? (
                    <ul className="mt-3 space-y-1 border-t border-slate-400/10 pt-2.5 text-[11px] text-slate-300">
                      {city.topPlaces.slice(0, 5).map((place, idx) => (
                        <li key={place} className="truncate">
                          <span className="mr-1.5 font-mono text-[#2DD4BF]/90">{idx + 1}.</span>
                          {place}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 border-t border-slate-400/10 pt-2.5 text-[11px] text-slate-500">
                      Click to load 5 famous local tourist places & photos live.
                    </p>
                  )}
                </div>

                <div className="mt-3 text-[11px] font-medium text-[#5EEAD4]">
                  {city.topPlaces.length > 0
                    ? `Open ${city.topPlaces.length} top places →`
                    : 'Discover 5 places →'}
                </div>
              </button>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-[#2DD4BF]/40 bg-[#0D1B2E] px-6 py-2.5 text-sm font-medium text-[#5EEAD4] transition-colors hover:bg-[#14B8A6]/15 cursor-pointer"
              >
                Load more cities ({(filtered.length - visibleCount).toLocaleString()} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
