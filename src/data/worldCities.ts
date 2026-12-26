import type { BiomeTheme, Destination, WorldCityEntry } from '../types/travel';
import { CURATED_WORLD_CITIES } from './worldCitiesData';
import { EXTRA_CITY_GROUPS } from './worldCitiesExtra';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function normKey(name: string, country: string): string {
  return `${slugify(name)}::${slugify(country)}`;
}

const byKey = new Map<string, WorldCityEntry>();
const byNameOnly = new Set<string>();

// 1. Add curated cities with 3–5 real local famous tourist places first (highest priority)
for (const [name, country, continent, region, topPlaces] of CURATED_WORLD_CITIES) {
  const key = normKey(name, country);
  if (byKey.has(key)) continue;
  byKey.set(key, {
    id: `wcity-${slugify(name)}-${slugify(country)}`,
    name,
    country,
    continent,
    region,
    topPlaces,
  });
  byNameOnly.add(slugify(name));
}

// 2. Add every additional unique city from all continental & regional lists
for (const [country, continent, region, cities] of EXTRA_CITY_GROUPS) {
  for (const name of cities) {
    const key = normKey(name, country);
    if (byKey.has(key)) continue;
    // Skip accidental exact duplicate when same un-disambiguated name already exists in curated list
    if (!name.includes('(') && byNameOnly.has(slugify(name))) {
      const existingSameName = Array.from(byKey.values()).find(
        (c) => slugify(c.name) === slugify(name)
      );
      if (existingSameName && existingSameName.country === country) continue;
    }
    byKey.set(key, {
      id: `wcity-${slugify(name)}-${slugify(country)}`,
      name,
      country,
      continent,
      region,
      topPlaces: [],
    });
  }
}

export const ALL_WORLD_CITIES: WorldCityEntry[] = Array.from(byKey.values());

export const CURATED_CITIES_WITH_SPOTS_COUNT = ALL_WORLD_CITIES.filter(
  (c) => c.topPlaces.length > 0
).length;

export const WORLD_CITY_REGIONS = [
  'All',
  'Top Global',
  'South Asia',
  'Middle East',
  'Southeast Asia',
  'East Asia',
  'Central Asia',
  'Europe',
  'Africa',
  'Americas',
  'Oceania',
] as const;

export type WorldCityRegionFilter = (typeof WORLD_CITY_REGIONS)[number];

/**
 * Lookup approximate country coordinates fallback from worldCountries map
 * so instant city guides still center the interactive map cleanly.
 */
export function buildInstantDestinationFromCity(
  city: WorldCityEntry,
  fallbackLat = 20,
  fallbackLng = 0,
  fallbackBiome: BiomeTheme = 'urban'
): Destination {
  const cleanName = city.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const isIndia = city.country.toLowerCase() === 'india';
  const spots = city.topPlaces.slice(0, 5);

  return {
    id: city.id,
    name: cleanName,
    country: city.country,
    stateOrRegion: city.region,
    continent: city.continent,
    isIndia,
    lat: city.lat ?? fallbackLat,
    lng: city.lng ?? fallbackLng,
    biome: fallbackBiome,
    summary:
      spots.length > 0
        ? `Explore ${cleanName}, ${city.country} (${city.region}) with ${spots.length} famous local tourist landmarks ready to browse with photos, directions, videos, and traveler reviews. Click "Load Live Web Guide" below anytime for live coordinates, local food, nature spots, and current safety advisories.`
        : `Explore ${cleanName}, ${city.country}. Click "Load Live Web Guide" to pull five verified local attractions, coordinates, food, and safety conditions.`,
    bestSeason: 'Load live web guide for seasonal weather recommendations.',
    tags: [city.continent, city.region, spots.length > 0 ? 'Top Spots Ready' : 'Global Directory'],
    categories: ['cities', 'historical-places'],
    recommendedAttractions: spots.map((placeName, idx) => ({
      name: placeName,
      type: idx === 0 ? 'Signature Landmark' : idx === 1 ? 'Famous Attraction' : 'Local Highlight',
      description: `Notable local attraction in ${cleanName}, ${city.country}. Open Directions or Videos below, or load the full live web guide for detailed background and tips.`,
      highlight: `Part of ${cleanName}’s top ${spots.length} local places.`,
    })),
    natureSpots: [],
    historicalSpots: [],
    localFood: ['Use "Load Live Web Guide" to discover popular local dishes and food markets.'],
    cultureNotes: `Respect local customs, heritage sites, and community guidelines while exploring ${cleanName}, ${city.country}.`,
    travelTips: [
      'Confirm opening hours, entry tickets, and local transit directly with official sources.',
      'Click "Load Live Web Guide" to fetch detailed local tips, nature reserves, and historical background.',
    ],
    safety: {
      level: 'yellow',
      summary:
        'Current live safety advisory not loaded yet. Click "Verify live conditions" or "Load Live Web Guide" to check official travel advisories before travelling.',
      warnings: [
        'Always verify current local weather, transport, and entry rules officially before visiting.',
      ],
      emergencyInfo: 'Verify local emergency numbers with official government tourism authorities.',
      sourceLabel: 'Global City Directory (load live advisory to verify)',
      lastUpdated: new Date().toISOString().slice(0, 10),
      verified: false,
    },
    isWebGenerated: false,
  };
}
