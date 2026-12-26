import { ArrowLeft, ArrowUpRight, Compass, Landmark, Trees } from 'lucide-react';
import type { CountryProfile, Destination } from '../types/travel';
import { DestinationArtwork } from './DestinationArtwork';
import { InteractiveMap } from './InteractiveMap';
import { SafetySection } from './SafetySection';

interface CountryDetailViewProps {
  country: CountryProfile;
  matchingDestinations: Destination[];
  onBack: () => void;
  onOpenDestination: (dest: Destination) => void;
  onDiscoverCity: (cityQuery: string) => void;
}

export function CountryDetailView({
  country,
  matchingDestinations,
  onBack,
  onOpenDestination,
  onDiscoverCity,
}: CountryDetailViewProps) {
  const handleCityClick = (cityName: string) => {
    const curated = matchingDestinations.find(
      (d) => d.name.toLowerCase() === cityName.toLowerCase()
    );
    if (curated) {
      onOpenDestination(curated);
    } else {
      onDiscoverCity(`${cityName}, ${country.name}`);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#5EEAD4] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to world exploration
      </button>

      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-slate-400/15">
          <DestinationArtwork
            alt={country.name}
            biome={country.biome}
            label={country.continent}
            photoQuery={country.name}
            className="h-full min-h-[220px] w-full"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 sm:p-8">
          <div className="text-xs font-medium text-[#5EEAD4]">
            {country.continent}
            <span aria-hidden="true" className="mx-1.5 text-slate-500">
              ·
            </span>
            Capital: {country.capital}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {country.name}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{country.overview}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">{country.travelInfo}</p>
        </div>
      </div>

      <SafetySection destinationName={country.name} initialSafety={country.safety} />

      <section>
        <h2 className="text-2xl font-semibold text-white">Major Cities to Explore</h2>
        <p className="mt-1 text-sm text-slate-400">
          Select any city to view its five recommended places, nature spots, history, and safety notes.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {country.majorCities.map((city) => {
            const hasCurated = matchingDestinations.some(
              (d) => d.name.toLowerCase() === city.toLowerCase()
            );
            return (
              <button
                key={city}
                type="button"
                onClick={() => handleCityClick(city)}
                className="group flex items-center justify-between rounded-xl border border-slate-400/15 bg-[#0D1B2E] px-5 py-4 text-left transition-colors hover:border-[#2DD4BF]/50 hover:bg-[#11223A] cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-white group-hover:text-[#5EEAD4]">{city}</div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {hasCurated ? 'Curated 5-spot guide' : 'Discover live via web search'}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-[#2DD4BF]" />
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
          <div className="flex items-center gap-2">
            <Trees className="h-5 w-5 text-emerald-300" />
            <h2 className="text-lg font-semibold text-white">Natural Attractions</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300 list-disc pl-5">
            {country.naturalHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-amber-300" />
            <h2 className="text-lg font-semibold text-white">Historical Attractions</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300 list-disc pl-5">
            {country.historicalHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-[#2DD4BF]" />
          <h2 className="text-lg font-semibold text-white">Culture & Food</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{country.cultureAndFood}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">{country.name} Map</h2>
        <InteractiveMap
          destinations={matchingDestinations}
          center={{ lat: country.lat, lng: country.lng }}
          zoom={4}
          heightClass="h-[380px]"
          onSelectDestination={onOpenDestination}
          showSetupNotice={false}
        />
      </section>
    </div>
  );
}
