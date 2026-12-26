import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Landmark, Loader2, MapPin, Search, Tag, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { COUNTRIES, DESTINATIONS } from '../data/destinations';
import { INDIA_STATES_AND_UTS } from '../data/indiaStates';
import { ALL_WORLD_CITIES } from '../data/worldCities';
import { ALL_WORLD_COUNTRIES } from '../data/worldCountries';
import type {
  CategoryItem,
  CountryProfile,
  Destination,
  IndiaStateProfile,
  WorldCityEntry,
  WorldCountryEntry,
  WorldSearchResult,
} from '../types/travel';

interface SearchOmniboxProps {
  placeholder?: string;
  onSelectDestination: (dest: Destination) => void;
  onSelectCountry: (country: CountryProfile) => void;
  onSelectWorldCountry?: (entry: WorldCountryEntry) => void;
  onSelectWorldCity?: (city: WorldCityEntry) => void;
  onSelectCategory: (cat: CategoryItem) => void;
  onSelectIndiaState: (state: IndiaStateProfile) => void;
  onLiveWebSearch: (query: string) => void;
  searchingWeb?: boolean;
  size?: 'hero' | 'compact';
}

export function SearchOmnibox({
  placeholder = 'Search any city, country, state, or attraction...',
  onSelectDestination,
  onSelectCountry,
  onSelectWorldCountry,
  onSelectWorldCity,
  onSelectCategory,
  onSelectIndiaState,
  onLiveWebSearch,
  searchingWeb = false,
  size = 'hero',
}: SearchOmniboxProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [worldResults, setWorldResults] = useState<WorldSearchResult[]>([]);
  const [loadingWorld, setLoadingWorld] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setWorldResults([]);
      setLoadingWorld(false);
      return;
    }
    let cancelled = false;
    setLoadingWorld(true);
    const timer = setTimeout(() => {
      fetch(`/api/world-search?q=${encodeURIComponent(trimmed)}`)
        .then((res) => (res.ok ? res.json() : { items: [] }))
        .then((data: { items?: WorldSearchResult[] }) => {
          if (!cancelled) {
            setWorldResults(Array.isArray(data.items) ? data.items.slice(0, 8) : []);
          }
        })
        .catch(() => {
          if (!cancelled) setWorldResults([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingWorld(false);
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const q = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!q) {
      return {
        destinations: DESTINATIONS.slice(0, 5),
        worldCities: [] as WorldCityEntry[],
        countries: [] as CountryProfile[],
        worldCountries: [] as WorldCountryEntry[],
        states: [] as IndiaStateProfile[],
        categories: [] as CategoryItem[],
      };
    }
    const curatedDestinations = DESTINATIONS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.stateOrRegion.toLowerCase().includes(q) ||
        d.recommendedAttractions.some((a) => a.name.toLowerCase().includes(q)) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 5);
    const curatedDestNames = new Set(curatedDestinations.map((d) => d.name.toLowerCase()));

    const worldCityCandidates = ALL_WORLD_CITIES.filter((c) => {
      if (curatedDestNames.has(c.name.toLowerCase())) return false;
      return (
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.topPlaces.some((p) => p.toLowerCase().includes(q))
      );
    });
    worldCityCandidates.sort((a, b) => {
      const aExact = a.name.toLowerCase() === q ? 0 : a.name.toLowerCase().startsWith(q) ? 1 : 2;
      const bExact = b.name.toLowerCase() === q ? 0 : b.name.toLowerCase().startsWith(q) ? 1 : 2;
      if (aExact !== bExact) return aExact - bExact;
      const aSpots = a.topPlaces.length > 0 ? 0 : 1;
      const bSpots = b.topPlaces.length > 0 ? 0 : 1;
      return aSpots - bSpots;
    });

    const curatedCountries = COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.continent.toLowerCase().includes(q)
    ).slice(0, 3);
    const curatedNames = new Set(curatedCountries.map((c) => c.name.toLowerCase()));
    const worldCountries = ALL_WORLD_COUNTRIES.filter(
      (c) =>
        !curatedNames.has(c.name.toLowerCase()) &&
        (c.name.toLowerCase().includes(q) ||
          c.capital.toLowerCase().includes(q) ||
          c.continent.toLowerCase().includes(q) ||
          c.majorCities.some((city) => city.toLowerCase().includes(q)))
    ).slice(0, 5);

    return {
      destinations: curatedDestinations,
      worldCities: worldCityCandidates.slice(0, 8),
      countries: curatedCountries,
      worldCountries,
      states: INDIA_STATES_AND_UTS.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.capital.toLowerCase().includes(q) ||
          s.signaturePlaces.some((p) => p.toLowerCase().includes(q))
      ).slice(0, 3),
      categories: CATEGORIES.filter((cat) => cat.name.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (matches.destinations.length === 1 && matches.destinations[0].name.toLowerCase() === q) {
      onSelectDestination(matches.destinations[0]);
      setOpen(false);
      return;
    }
    const exactWorldCity = matches.worldCities.find(
      (c) => c.name.toLowerCase() === q && c.topPlaces.length > 0
    );
    if (exactWorldCity && onSelectWorldCity) {
      onSelectWorldCity(exactWorldCity);
      setOpen(false);
      return;
    }
    setOpen(false);
    onLiveWebSearch(query.trim());
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 rounded-2xl border border-slate-300/20 bg-[#0B1728]/90 backdrop-blur-md transition-colors focus-within:border-[#2DD4BF]/70 ${
          size === 'hero' ? 'p-2 pl-4 shadow-2xl shadow-black/40' : 'p-1.5 pl-3'
        }`}
      >
        <Search className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`min-w-0 flex-1 bg-transparent text-white placeholder-slate-400 focus:outline-none ${
            size === 'hero' ? 'py-2 text-sm sm:text-base' : 'py-1.5 text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            aria-label="Clear search"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          disabled={searchingWeb || !query.trim()}
          className={`inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] font-semibold text-[#07111F] transition-colors hover:bg-[#2DD4BF] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer ${
            size === 'hero' ? 'px-5 py-2.5 text-sm' : 'px-3.5 py-1.5 text-xs'
          }`}
        >
          {searchingWeb ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {searchingWeb ? 'Searching...' : 'Explore'}
        </button>
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[420px] overflow-y-auto rounded-2xl border border-slate-400/20 bg-[#0D1B2E] p-2 shadow-2xl shadow-black/60">
          {matches.destinations.length > 0 && (
            <div className="mb-1">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">
                {q ? 'Curated destinations' : 'Quick jump'}
              </div>
              {matches.destinations.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectDestination(d);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{d.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {d.stateOrRegion} · {d.country}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {matches.worldCities.length > 0 && (
            <div className="mb-1 border-t border-slate-400/10 pt-1">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">
                Global Cities Directory ({ALL_WORLD_CITIES.length.toLocaleString()}+ cities)
              </div>
              {matches.worldCities.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (onSelectWorldCity) {
                      onSelectWorldCity(city);
                    } else {
                      onLiveWebSearch(`${city.name}, ${city.country}`);
                    }
                  }}
                  className="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5EEAD4]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-white">{city.name}</span>
                      <span className="text-[11px] text-slate-400 truncate">
                        {city.country} · {city.region}
                      </span>
                    </div>
                    {city.topPlaces.length > 0 ? (
                      <div className="mt-0.5 truncate text-[11px] text-[#5EEAD4]/85">
                        Top places: {city.topPlaces.slice(0, 4).join(' · ')}
                      </div>
                    ) : (
                      <div className="mt-0.5 truncate text-[11px] text-slate-500">
                        Click to fetch 5 live local tourist places
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {(matches.countries.length > 0 || matches.worldCountries.length > 0) && (
            <div className="mb-1 border-t border-slate-400/10 pt-1">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">
                Countries (195-country world atlas)
              </div>
              {matches.countries.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectCountry(c);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <Globe className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{c.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {c.continent} · Capital: {c.capital} · {c.majorCities.length} featured cities
                    </div>
                  </div>
                </button>
              ))}
              {matches.worldCountries.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (onSelectWorldCountry) {
                      onSelectWorldCountry(c);
                    } else {
                      onLiveWebSearch(`${c.majorCities[0] || c.capital}, ${c.name}`);
                    }
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <Globe className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{c.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {c.continent} · Capital: {c.capital} · {c.majorCities.slice(0, 3).join(', ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {matches.states.length > 0 && (
            <div className="mb-1 border-t border-slate-400/10 pt-1">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">India states & UTs</div>
              {matches.states.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectIndiaState(s);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <Landmark className="h-4 w-4 shrink-0 text-amber-300" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{s.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {s.kind} · {s.highlightCities.slice(0, 3).join(', ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {matches.categories.length > 0 && (
            <div className="mb-1 border-t border-slate-400/10 pt-1">
              <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400">Categories</div>
              {matches.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectCategory(cat);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <Tag className="h-4 w-4 shrink-0 text-slate-300" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{cat.name}</div>
                    <div className="truncate text-xs text-slate-400">{cat.group}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {q && (loadingWorld || worldResults.length > 0) && (
            <div className="mb-1 border-t border-slate-400/10 pt-1">
              <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-medium text-slate-400">
                <span>All Earth Cities & Tourist Places (OpenStreetMap Live Index)</span>
                {loadingWorld && <Loader2 className="h-3 w-3 animate-spin text-[#2DD4BF]" />}
              </div>
              {worldResults.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onLiveWebSearch(`${place.name}${place.country ? `, ${place.country}` : ''}`);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{place.name}</div>
                    <div className="truncate text-xs text-slate-400">
                      {place.displayName}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase shrink-0">
                    {place.type.replace(/_/g, ' ')}
                  </span>
                </button>
              ))}
            </div>
          )}

          {q && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLiveWebSearch(query.trim());
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-slate-400/15 bg-[#14B8A6]/10 px-3 py-2.5 text-left transition-colors hover:bg-[#14B8A6]/20 cursor-pointer"
            >
              <Globe className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-[#5EEAD4]">
                  Discover “{query.trim()}” live via web search
                </div>
                <div className="text-xs text-slate-300">
                  Fetch 5 recommended spots, nature, history, and safety advisories
                </div>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
