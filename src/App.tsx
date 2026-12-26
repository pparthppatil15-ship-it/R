import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowRight,
  Bot,
  Building2,
  Compass,
  Crown,
  Globe,
  Heart,
  Landmark,
  Loader2,
  Lock,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  Search,
  User as UserIcon,
  WifiOff,
  X,
} from 'lucide-react';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { AuthModal } from './components/AuthModal';
import { CategoriesView } from './components/CategoriesView';
import { CityDetailView } from './components/CityDetailView';
import { CountryDetailView } from './components/CountryDetailView';
import { DestinationArtwork } from './components/DestinationArtwork';
import { DestinationCard } from './components/DestinationCard';
import { HotelRegistrationView } from './components/HotelRegistrationView';
import { HotelsView } from './components/HotelsView';
import { IndiaExploreView } from './components/IndiaExploreView';
import { LiveMapPage } from './components/LiveMapPage';
import { MakerPanelView } from './components/MakerPanelView';
import { ProMembershipView } from './components/ProMembershipView';
import { SearchOmnibox } from './components/SearchOmnibox';
import { SiteLockGate } from './components/SiteLockGate';
import { SponsoredBanner } from './components/SponsoredBanner';
import { TripPlannerView } from './components/TripPlannerView';
import { VideoModal } from './components/VideoModal';
import { WorldCitiesDirectory } from './components/WorldCitiesDirectory';
import { CATEGORIES } from './data/categories';
import {
  CONTINENTS,
  COUNTRIES,
  DESTINATIONS,
  FEATURED_DESTINATIONS,
  HERO_EARTH_IMAGE,
} from './data/destinations';
import { ALL_WORLD_CITIES, buildInstantDestinationFromCity } from './data/worldCities';
import { ALL_WORLD_COUNTRIES } from './data/worldCountries';
import {
  auth,
  createCloudReview,
  deleteCloudReview,
  isMakerUser,
  listActiveHotels,
  listCloudReviews,
  listMyBookings,
  listMyHotels,
  signOutAccount,
} from './lib/firebase';
import { fetchPaymentConfig } from './utils/payments';
import type {
  AppView,
  BiomeTheme,
  CategoryItem,
  Continent,
  CountryProfile,
  DailyAiUsage,
  Destination,
  HotelBooking,
  HotelListing,
  IndiaStateProfile,
  NearbyOsmPlace,
  PaymentConfig,
  SafetyLevel,
  SavedTrip,
  SubscriptionState,
  UserReview,
  WorldCityEntry,
  WorldCountryEntry,
} from './types/travel';
import {
  FREE_DAILY_AI_LIMIT,
  FREE_SAVED_PLACES_LIMIT,
  FREE_SAVED_TRIPS_LIMIT,
  PRO_PRICE_INR,
  incrementDailyAiUsage,
  loadDailyAiUsage,
  loadOfflineGuides,
  loadRecentDestinations,
  loadReviews,
  loadSavedDestinations,
  loadSavedTrips,
  loadSubscription,
  recordRecentDestination,
  saveDestinations,
  saveOfflineGuides,
  saveReviews,
  saveSubscription,
  saveTrips,
} from './utils/storage';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeDestination, setActiveDestination] = useState<Destination | null>(null);
  const [activeCountry, setActiveCountry] = useState<CountryProfile | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [exploreFilter, setExploreFilter] = useState<string>('All');
  const [worldContinent, setWorldContinent] = useState<Continent>('Asia');
  const [worldCountryQuery, setWorldCountryQuery] = useState('');
  const [plannerInitialDest, setPlannerInitialDest] = useState('');

  // Persisted localStorage state
  const [savedPlaces, setSavedPlaces] = useState<Destination[]>(() => loadSavedDestinations());
  const [recentPlaces, setRecentPlaces] = useState<Destination[]>(() => loadRecentDestinations());
  const [reviews, setReviews] = useState<UserReview[]>(() => loadReviews());
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>(() => loadSavedTrips());
  const [subscription, setSubscription] = useState<SubscriptionState>(() => loadSubscription());
  const [aiUsage, setAiUsage] = useState<DailyAiUsage>(() => loadDailyAiUsage());
  const [offlineGuides, setOfflineGuides] = useState<Destination[]>(() => loadOfflineGuides());
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  // Modals & drawers
  const [aiOpen, setAiOpen] = useState(false);
  const [aiContext, setAiContext] = useState<string>('');
  const [videoModal, setVideoModal] = useState<{ open: boolean; name: string; subtitle?: string }>({
    open: false,
    name: '',
  });

  // Auth, Hotels, Bookings, Payments & Maker Site Lock
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [hotels, setHotels] = useState<HotelListing[]>([]);
  const [myHotels, setMyHotels] = useState<HotelListing[]>([]);
  const [myBookings, setMyBookings] = useState<HotelBooking[]>([]);
  const [hotelsLoading, setHotelsLoading] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    razorpayConfigured: false,
    razorpayKeyId: null,
    stripeConfigured: false,
    activeProvider: null,
    currency: 'INR',
  });
  const [siteLocked, setSiteLocked] = useState(false);
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [makerToken, setMakerToken] = useState<string | null>(null);

  // Geolocation permission & nearby live tourist places
  const [geoState, setGeoState] = useState<'idle' | 'prompting' | 'granted' | 'denied'>('idle');
  const [geoBannerDismissed, setGeoBannerDismissed] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyOsmPlace[]>([]);

  // Live web-grounded search state
  const [searchingWeb, setSearchingWeb] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);

  const savedIds = useMemo(() => new Set(savedPlaces.map((p) => p.id)), [savedPlaces]);
  const offlineIds = useMemo(() => new Set(offlineGuides.map((g) => g.id)), [offlineGuides]);
  const isPro = subscription.tier === 'pro';
  const userIsMaker = isMakerUser(user);

  const refreshHotelsAndBookings = async (currentUser: User | null = user) => {
    setHotelsLoading(true);
    try {
      const publicHotels = await listActiveHotels(50);
      setHotels(publicHotels);
      if (currentUser) {
        const [owned, booked] = await Promise.all([
          listMyHotels(currentUser.uid).catch(() => []),
          listMyBookings(currentUser.uid).catch(() => []),
        ]);
        setMyHotels(owned);
        setMyBookings(booked);
      } else {
        setMyHotels([]);
        setMyBookings([]);
      }
    } catch {
      // keep existing UI state gracefully
    } finally {
      setHotelsLoading(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void refreshHotelsAndBookings(nextUser);
    });
    return unsub;
  }, []);

  useEffect(() => {
    void fetchPaymentConfig().then(setPaymentConfig);
    fetch('/api/admin/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { siteLocked?: boolean } | null) => {
        if (data && typeof data.siteLocked === 'boolean') {
          setSiteLocked(data.siteLocked);
        }
      })
      .catch(() => undefined);

    void listCloudReviews()
      .then((cloud) => {
        if (cloud.length > 0) {
          setReviews((prev) => {
            const seen = new Set(cloud.map((c) => c.id));
            return [...cloud, ...prev.filter((p) => !seen.has(p.id))];
          });
        }
      })
      .catch(() => undefined);
  }, []);

  const requestLocationPermission = () => {
    if (!navigator.geolocation) {
      setGeoState('denied');
      return;
    }
    setGeoState('prompting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoState('granted');
        const { latitude, longitude } = pos.coords;
        fetch(`/api/nearby-osm?lat=${latitude}&lng=${longitude}&radius=15000`)
          .then((r) => (r.ok ? r.json() : { items: [] }))
          .then((data: { items?: NearbyOsmPlace[] }) => {
            setNearbyPlaces(Array.isArray(data.items) ? data.items : []);
          })
          .catch(() => undefined);
      },
      () => {
        setGeoState('denied');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view, activeDestination?.id, activeCountry?.id]);

  const navigate = (next: AppView) => {
    setView(next);
    setMobileMenuOpen(false);
    setWebError(null);
  };

  const handleToggleSave = (dest: Destination) => {
    setSavedPlaces((prev) => {
      const exists = prev.some((p) => p.id === dest.id);
      if (!exists && subscription.tier === 'free' && prev.length >= FREE_SAVED_PLACES_LIMIT) {
        setLimitNotice(
          `Free mode allows up to ${FREE_SAVED_PLACES_LIMIT} saved places. Upgrade to TRAVELVERSE Pro (₹${PRO_PRICE_INR}/mo) for unlimited bookmarks.`
        );
        return prev;
      }
      setLimitNotice(null);
      const next = exists ? prev.filter((p) => p.id !== dest.id) : [dest, ...prev];
      saveDestinations(next);
      return next;
    });
  };

  const handleToggleOffline = (dest: Destination) => {
    if (subscription.tier !== 'pro') {
      navigate('pro');
      return;
    }
    setOfflineGuides((prev) => {
      const exists = prev.some((g) => g.id === dest.id);
      const next = exists ? prev.filter((g) => g.id !== dest.id) : [dest, ...prev];
      saveOfflineGuides(next);
      return next;
    });
  };

  const handleActivatePro = () => {
    const next: SubscriptionState = {
      tier: 'pro',
      activatedAt: new Date().toISOString(),
    };
    setSubscription(next);
    saveSubscription(next);
    setLimitNotice(null);
  };

  const handleDowngradeFree = () => {
    const next: SubscriptionState = {
      tier: 'free',
    };
    setSubscription(next);
    saveSubscription(next);
  };

  const handleConsumeAiQuestion = () => {
    const next = incrementDailyAiUsage();
    setAiUsage(next);
  };

  const handleOpenDestination = (dest: Destination) => {
    setActiveDestination(dest);
    setRecentPlaces(recordRecentDestination(dest));
    setView('city');
    setMobileMenuOpen(false);
    setWebError(null);
  };

  const handleOpenCountry = (country: CountryProfile) => {
    setActiveCountry(country);
    setView('country');
    setMobileMenuOpen(false);
    setWebError(null);
  };

  const handleSelectWorldCountry = (entry: WorldCountryEntry) => {
    const curatedCountry = COUNTRIES.find(
      (c) => c.name.toLowerCase() === entry.name.toLowerCase()
    );
    if (curatedCountry) {
      handleOpenCountry(curatedCountry);
      return;
    }
    const cityToDiscover = entry.majorCities[0] || entry.capital;
    void handleLiveWebSearch(`${cityToDiscover}, ${entry.name}`);
  };

  const handleSelectWorldCity = (city: WorldCityEntry) => {
    const cleanName = city.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const curatedMatch = DESTINATIONS.find(
      (d) =>
        d.name.toLowerCase() === cleanName.toLowerCase() ||
        d.name.toLowerCase() === city.name.toLowerCase()
    );
    if (curatedMatch) {
      handleOpenDestination(curatedMatch);
      return;
    }

    if (city.topPlaces.length > 0) {
      const countryEntry = ALL_WORLD_COUNTRIES.find(
        (c) =>
          c.name.toLowerCase() === city.country.toLowerCase() ||
          city.country.toLowerCase().includes(c.name.toLowerCase())
      );
      const instantDest = buildInstantDestinationFromCity(
        city,
        countryEntry?.lat ?? 20,
        countryEntry?.lng ?? 0,
        countryEntry?.biome ?? 'urban'
      );
      handleOpenDestination(instantDest);
      return;
    }

    void handleLiveWebSearch(`${cleanName}, ${city.country}`);
  };

  const handleOpenCategory = (cat: CategoryItem) => {
    setSelectedCategoryId(cat.id);
    setView('categories');
    setMobileMenuOpen(false);
  };

  const handleOpenIndiaState = (state: IndiaStateProfile) => {
    const curated = DESTINATIONS.find(
      (d) =>
        d.isIndia &&
        (d.stateOrRegion.toLowerCase() === state.name.toLowerCase() ||
          state.highlightCities.some((c) => c.toLowerCase() === d.name.toLowerCase()))
    );
    if (curated) {
      handleOpenDestination(curated);
    } else {
      void handleLiveWebSearch(`${state.highlightCities[0]}, ${state.name}, India`);
    }
  };

  const handleAddReview = (entry: Omit<UserReview, 'id' | 'createdAt'>) => {
    if (user) {
      void createCloudReview(entry)
        .then((created) => {
          setReviews((prev) => [created, ...prev]);
        })
        .catch(() => {
          const fallback: UserReview = {
            ...entry,
            id: `rev-${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          setReviews((prev) => {
            const next = [fallback, ...prev];
            saveReviews(next);
            return next;
          });
        });
      return;
    }
    const created: UserReview = {
      ...entry,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => {
      const next = [created, ...prev];
      saveReviews(next);
      return next;
    });
  };

  const handleDeleteReview = (id: string) => {
    if (user) {
      void deleteCloudReview(id).catch(() => undefined);
    }
    setReviews((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveReviews(next);
      return next;
    });
  };

  const handleSaveTrip = (trip: SavedTrip): boolean => {
    const alreadyExists = savedTrips.some((t) => t.id === trip.id);
    if (!alreadyExists && subscription.tier === 'free' && savedTrips.length >= FREE_SAVED_TRIPS_LIMIT) {
      setLimitNotice(
        `Free mode allows up to ${FREE_SAVED_TRIPS_LIMIT} saved trips. Upgrade to TRAVELVERSE Pro (₹${PRO_PRICE_INR}/mo) for unlimited itineraries.`
      );
      return false;
    }
    setLimitNotice(null);
    setSavedTrips((prev) => {
      const next = [trip, ...prev.filter((t) => t.id !== trip.id)];
      saveTrips(next);
      return next;
    });
    return true;
  };

  const handleDeleteTrip = (id: string) => {
    setSavedTrips((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTrips(next);
      return next;
    });
  };

  const handleLiveWebSearch = async (query: string) => {
    const q = query.trim();
    if (!q) return;

    // Fast path: exact match inside curated atlas
    const curatedMatch = DESTINATIONS.find(
      (d) =>
        d.name.toLowerCase() === q.toLowerCase() ||
        q.toLowerCase() === `${d.name.toLowerCase()}, ${d.country.toLowerCase()}`
    );
    if (curatedMatch) {
      handleOpenDestination(curatedMatch);
      return;
    }

    setSearchingWeb(true);
    setWebError(null);

    try {
      const res = await fetch('/api/ai/city-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (!res.ok || !data?.guide) {
        setWebError(
          data?.error ||
            `Could not find web-grounded travel information for “${q}”. Please check your query or try the AI Assistant.`
        );
        return;
      }

      const g = data.guide;
      const validContinents: Continent[] = [
        'Asia',
        'Europe',
        'Africa',
        'North America',
        'South America',
        'Oceania',
      ];
      const continent: Continent = validContinents.includes(g.continent) ? g.continent : 'Asia';
      const validLevels: SafetyLevel[] = ['green', 'yellow', 'orange', 'red'];
      const level: SafetyLevel = validLevels.includes(g.safety?.level) ? g.safety.level : 'yellow';

      const biomeMap: Array<[string, BiomeTheme]> = [
        ['lake', 'lake'],
        ['mountain', 'mountain'],
        ['peak', 'mountain'],
        ['alps', 'mountain'],
        ['beach', 'coast'],
        ['coast', 'coast'],
        ['island', 'island'],
        ['desert', 'desert'],
        ['forest', 'forest'],
        ['glacier', 'polar'],
        ['canyon', 'canyon'],
      ];
      const summaryLower = `${g.name ?? ''} ${g.summary ?? ''}`.toLowerCase();
      const biome: BiomeTheme =
        biomeMap.find(([kw]) => summaryLower.includes(kw))?.[1] ?? 'urban';

      const liveDest: Destination = {
        id: `web-${String(g.name || q)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`,
        name: String(g.name || q),
        country: String(g.country || 'Worldwide'),
        stateOrRegion: String(g.stateOrRegion || 'Region'),
        continent,
        isIndia: Boolean(g.isIndia || String(g.country).toLowerCase() === 'india'),
        lat: Number.isFinite(Number(g.lat)) ? Number(g.lat) : 20,
        lng: Number.isFinite(Number(g.lng)) ? Number(g.lng) : 0,
        biome,
        summary: String(g.summary || `Travel guide discovered live for ${q}.`),
        bestSeason: String(g.bestSeason || 'Check seasonal forecasts locally.'),
        tags: [continent, 'Web Discovered'],
        categories: ['cities', 'historical-places'],
        recommendedAttractions: Array.isArray(g.recommendedAttractions)
          ? g.recommendedAttractions.slice(0, 5)
          : [],
        natureSpots: Array.isArray(g.natureSpots) ? g.natureSpots.slice(0, 5) : [],
        historicalSpots: Array.isArray(g.historicalSpots) ? g.historicalSpots.slice(0, 5) : [],
        localFood: Array.isArray(g.localFood) ? g.localFood : ['Check local regional specialties.'],
        cultureNotes: String(
          g.cultureNotes || 'Respect local customs, regulations, and community spaces.'
        ),
        travelTips: Array.isArray(g.travelTips)
          ? g.travelTips
          : ['Confirm timings and entry rules directly with official local authorities.'],
        safety: {
          level,
          summary: String(
            g.safety?.summary ||
              'Current safety information not verified. Check official local advisories before travelling.'
          ),
          warnings: Array.isArray(g.safety?.warnings)
            ? g.safety.warnings
            : ['Verify official travel and weather advisories before departure.'],
          emergencyInfo: String(
            g.safety?.emergencyInfo || 'Confirm local emergency contact numbers upon arrival.'
          ),
          sourceLabel: String(g.safety?.sourceLabel || 'Web-grounded search summary'),
          lastUpdated: String(g.safety?.lastUpdated || new Date().toISOString().slice(0, 10)),
          verified: Boolean(data.grounded && Array.isArray(data.sources) && data.sources.length > 0),
        },
        sourceAttribution: Array.isArray(data.sources) ? data.sources : [],
        isWebGenerated: true,
      };

      handleOpenDestination(liveDest);
    } catch {
      setWebError('Network error while searching live web sources. Please try again.');
    } finally {
      setSearchingWeb(false);
    }
  };

  // Filtered destinations for Explore page
  const exploredDestinations = useMemo(() => {
    if (exploreFilter === 'All') return DESTINATIONS;
    if (exploreFilter === 'India') return DESTINATIONS.filter((d) => d.isIndia);
    if (exploreFilter === 'International') return DESTINATIONS.filter((d) => !d.isIndia);
    if (exploreFilter === 'Hidden Gems') return DESTINATIONS.filter((d) => d.isHiddenGem);
    if (exploreFilter === 'Nature') {
      return DESTINATIONS.filter((d) =>
        ['mountain', 'lake', 'coast', 'forest', 'polar', 'island'].includes(d.biome)
      );
    }
    if (exploreFilter === 'Historical') {
      return DESTINATIONS.filter((d) =>
        d.categories.some((c) => ['historical-places', 'ancient-ruins', 'unesco-heritage-sites', 'forts', 'temples'].includes(c))
      );
    }
    return DESTINATIONS;
  }, [exploreFilter]);

  const featuredIndia = DESTINATIONS.filter((d) => d.isIndia && d.featured);
  const featuredWorld = DESTINATIONS.filter((d) => !d.isIndia && d.featured);
  const hiddenGems = DESTINATIONS.filter((d) => d.isHiddenGem);
  const indiaAll = DESTINATIONS.filter((d) => d.isIndia);

  const filteredWorldCountries = useMemo(() => {
    const q = worldCountryQuery.trim().toLowerCase();
    return ALL_WORLD_COUNTRIES.filter((c) => {
      if (!q) return c.continent === worldContinent;
      return (
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.continent.toLowerCase().includes(q) ||
        c.majorCities.some((city) => city.toLowerCase().includes(q))
      );
    });
  }, [worldContinent, worldCountryQuery]);

  const navLinks: Array<{ id: AppView; label: string }> = [
    { id: 'explore', label: 'Explore' },
    { id: 'world', label: 'World' },
    { id: 'map', label: 'Live Map' },
    { id: 'hotels', label: 'Hotels' },
  ];

  // Show website password lock when enabled by the maker (unless maker/visitor unlocked in memory)
  if (siteLocked && !visitorToken && !makerToken) {
    return (
      <SiteLockGate
        onUnlocked={(tok) => {
          setVisitorToken(tok);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07111F] text-[#F1F5F9]">
      {/* Clean 3-Zone Top Bar with Right-Corner Hotel Registration, Login/Signup & Maker Lock */}
      <header className="sticky top-0 z-40 border-b border-slate-400/15 bg-[#07111F]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-lg font-bold tracking-[0.14em] text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#5EEAD4] transition-colors"
          >
            TRAVELVERSE
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium" aria-label="Main navigation">
            {navLinks.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#5EEAD4]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#2DD4BF]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Right-Corner Hotel Registration, Login/Signup & Maker Lock */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('register-hotel')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#2DD4BF]/40 bg-[#14B8A6]/10 px-3 py-1.5 text-xs font-semibold text-[#5EEAD4] hover:bg-[#14B8A6]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Building2 className="h-3.5 w-3.5" />
              Register Hotel
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#0D1B2E] px-2.5 py-1.5 text-xs">
                <span className="max-w-[110px] truncate text-white font-medium">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
                <button
                  type="button"
                  onClick={() => void signOutAccount()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6] px-3.5 py-1.5 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserIcon className="h-3.5 w-3.5" />
                Login / Sign Up
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('maker')}
              aria-label="Maker security controls"
              title={userIsMaker ? 'Maker Security Panel' : 'Owner Lock'}
              className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                view === 'maker' || siteLocked
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                  : 'border-slate-400/20 text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-400/20 text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-400/15 bg-[#0A1626] px-4 py-4 space-y-2">
            <button type="button" onClick={() => navigate('home')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">Home</button>
            {navLinks.map((item) => (
              <button key={item.id} type="button" onClick={() => navigate(item.id)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">
                {item.label}
              </button>
            ))}
            <button type="button" onClick={() => navigate('india')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">India Atlas</button>
            <button type="button" onClick={() => navigate('categories')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">112 Categories</button>
            <button type="button" onClick={() => navigate('planner')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">Trip Planner</button>
            <button type="button" onClick={() => navigate('register-hotel')} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#5EEAD4] hover:bg-white/5">Register Hotel</button>
            <button type="button" onClick={() => navigate('maker')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-amber-300 hover:bg-white/5">Maker Security Lock</button>
            <button type="button" onClick={() => navigate('saved')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5">Saved Places ({savedPlaces.length})</button>
            <button type="button" onClick={() => navigate('pro')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-amber-300 hover:bg-amber-500/10">
              <Crown className="h-4 w-4" />
              {isPro ? 'Pro Active (Ad-Free)' : `Upgrade to Pro (₹${PRO_PRICE_INR}/mo)`}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOutAccount();
                }}
                className="block w-full rounded-lg border border-rose-400/30 px-3 py-2 text-center text-sm text-rose-200"
              >
                Sign Out ({user.displayName || user.email})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="block w-full rounded-lg bg-[#14B8A6] px-3 py-2.5 text-center text-sm font-semibold text-[#07111F]"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        )}
      </header>

      {/* Non-intrusive Location Permission Request Strip */}
      {!geoBannerDismissed && geoState !== 'granted' && (
        <div className="border-b border-slate-400/15 bg-[#0A182B] px-4 py-2">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <MapPin className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
              <span>
                {geoState === 'denied'
                  ? 'Location permission denied. Enable it in browser settings to discover tourist spots near you.'
                  : 'Allow location access to discover tourist spots, landmarks, and parks right around you.'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {geoState !== 'denied' && (
                <button
                  type="button"
                  onClick={requestLocationPermission}
                  disabled={geoState === 'prompting'}
                  className="rounded-lg bg-[#14B8A6] px-3 py-1 font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap cursor-pointer"
                >
                  {geoState === 'prompting' ? 'Requesting...' : 'Allow Location'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setGeoBannerDismissed(true)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global live web discovery / Free plan limit feedback */}
      {(searchingWeb || webError || limitNotice) && (
        <div className="border-b border-slate-400/15 bg-[#0D1B2E] px-4 py-2.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs">
            {searchingWeb ? (
              <div className="flex items-center gap-2 text-[#5EEAD4]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching live web sources to build a 5-spot destination guide with safety advisories...
              </div>
            ) : limitNotice ? (
              <div className="flex flex-wrap items-center gap-3 text-amber-200">
                <span>{limitNotice}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLimitNotice(null);
                    navigate('pro');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 font-semibold text-[#07111F] hover:bg-amber-300 cursor-pointer"
                >
                  <Crown className="h-3 w-3" />
                  Upgrade ₹{PRO_PRICE_INR}/mo
                </button>
              </div>
            ) : (
              <div className="text-rose-300">{webError}</div>
            )}
            {(webError || limitNotice) && !searchingWeb && (
              <button
                type="button"
                onClick={() => {
                  setWebError(null);
                  setLimitNotice(null);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <div>
            {/* Cinematic World Hero */}
            <section className="relative overflow-hidden border-b border-slate-400/15">
              <img
                src={HERO_EARTH_IMAGE}
                alt="Planet Earth glowing coastline and city lights from orbit"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#07111F] via-[#07111F]/85 to-[#07111F]/35" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07111F] via-transparent to-[#07111F]/40" />

              <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-[0.06em] text-[#5EEAD4]">
                    {ALL_WORLD_COUNTRIES.length} Countries · {ALL_WORLD_CITIES.length.toLocaleString()}+ Directory Cities · Live Global Index · Hotels & Bookings
                  </p>
                  <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                    Explore Beyond Boundaries
                  </h1>
                  <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg max-w-xl">
                    Search any city, town, village, or landmark on Earth to uncover five recommended attractions with photos, live maps, bookable hotels, safety conditions, and itineraries.
                  </p>

                  <div className="mt-8 max-w-xl">
                    <SearchOmnibox
                      onSelectDestination={handleOpenDestination}
                      onSelectCountry={handleOpenCountry}
                      onSelectWorldCountry={handleSelectWorldCountry}
                      onSelectWorldCity={handleSelectWorldCity}
                      onSelectCategory={handleOpenCategory}
                      onSelectIndiaState={handleOpenIndiaState}
                      onLiveWebSearch={handleLiveWebSearch}
                      searchingWeb={searchingWeb}
                    />
                  </div>

                  {/* Secondary hero action strip */}
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                    <button
                      type="button"
                      onClick={() => navigate('map')}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300/20 bg-[#0B1728]/80 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:border-[#2DD4BF]/60 hover:text-[#5EEAD4] whitespace-nowrap cursor-pointer"
                    >
                      <MapIcon className="h-4 w-4 text-[#2DD4BF]" />
                      Live Map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAiContext('Home exploration');
                        setAiOpen(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300/20 bg-[#0B1728]/80 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:border-[#2DD4BF]/60 hover:text-[#5EEAD4] whitespace-nowrap cursor-pointer"
                    >
                      <Bot className="h-4 w-4 text-[#38BDF8]" />
                      AI Travel Assistant
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('saved')}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300/20 bg-[#0B1728]/80 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:border-rose-400/50 hover:text-rose-200 whitespace-nowrap cursor-pointer"
                    >
                      <Heart className="h-4 w-4 text-rose-400" />
                      Saved Places ({savedPlaces.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('pro')}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold backdrop-blur-sm transition-colors whitespace-nowrap cursor-pointer ${
                        isPro
                          ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                          : 'border-amber-400/40 bg-[#0B1728]/80 text-amber-300 hover:border-amber-300 hover:bg-amber-500/15'
                      }`}
                    >
                      <Crown className="h-4 w-4" />
                      {isPro ? 'Pro Active · Ad-Free' : `Pro · ₹${PRO_PRICE_INR}/mo`}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {!isPro && (
              <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <SponsoredBanner onUpgradeClick={() => navigate('pro')} />
              </div>
            )}

            {/* Trending Destinations (exact 20% India / 80% International mix) */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Trending Worldwide
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    20% India ({featuredIndia.length} featured) · 80% international ({featuredWorld.length} featured) — click any city for five curated places.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5EEAD4] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View all destinations
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {FEATURED_DESTINATIONS.slice(0, 5).map((d) => (
                  <DestinationCard
                    key={d.id}
                    destination={d}
                    isSaved={savedIds.has(d.id)}
                    onToggleSave={handleToggleSave}
                    onOpen={handleOpenDestination}
                    onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                  />
                ))}
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {FEATURED_DESTINATIONS.slice(5, 10).map((d) => (
                  <DestinationCard
                    key={d.id}
                    destination={d}
                    isSaved={savedIds.has(d.id)}
                    onToggleSave={handleToggleSave}
                    onOpen={handleOpenDestination}
                    onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                  />
                ))}
              </div>
            </section>

            {/* Quick Bhopal 5-Spot Spotlight + India Banner */}
            <section className="border-y border-slate-400/15 bg-[#0A1626]/70">
              <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-xs font-medium text-amber-300">India Spotlight</div>
                    <h2 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                      Explore India — City by City
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Browse all 28 states & 8 union territories, starting with Bhopal’s five signature lakes, wildlife, and heritage sites.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('india')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Open full India atlas
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {DESTINATIONS[0].recommendedAttractions.map((spot, idx) => (
                    <button
                      key={spot.name}
                      type="button"
                      onClick={() => handleOpenDestination(DESTINATIONS[0])}
                      className="flex flex-col justify-between rounded-xl border border-slate-400/15 bg-[#0D1B2E] p-4 text-left transition-colors hover:border-[#2DD4BF]/50 cursor-pointer"
                    >
                      <div>
                        <span className="font-mono text-xs text-[#2DD4BF] tabular-nums">
                          0{idx + 1} · Bhopal
                        </span>
                        <h3 className="mt-1.5 text-sm font-semibold text-white">{spot.name}</h3>
                        <p className="mt-1 text-xs text-slate-400">{spot.type}</p>
                      </div>
                      <span className="mt-3 text-xs text-[#5EEAD4]">Explore →</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Popular Categories Preview */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                    {CATEGORIES.length} Exploration Categories
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Mountains, lakes, coral reefs, forts, rock-cut caves, wildlife sanctuaries, observatories, and more.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(null);
                    navigate('categories');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5EEAD4] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Show all {CATEGORIES.length} categories
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {CATEGORIES.slice(0, 12).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleOpenCategory(cat)}
                    className="rounded-xl border border-slate-400/15 bg-[#0D1B2E] px-4 py-3.5 text-left text-sm font-medium text-slate-100 transition-colors hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </section>

            {/* Continents Grid */}
            <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-2xl font-semibold text-white sm:text-3xl">Browse by Continent</h2>
                <button
                  type="button"
                  onClick={() => navigate('world')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5EEAD4] hover:underline whitespace-nowrap cursor-pointer"
                >
                  World atlas
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CONTINENTS.map((cont) => (
                  <button
                    key={cont.id}
                    type="button"
                    onClick={() => {
                      setWorldContinent(cont.id);
                      navigate('world');
                    }}
                    className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5 text-left transition-colors hover:border-[#38BDF8]/50 hover:bg-[#11223A] cursor-pointer"
                  >
                    <Globe className="h-5 w-5 text-[#38BDF8]" />
                    <h3 className="mt-3 text-base font-semibold text-white">{cont.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{cont.summary}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Hidden Gems & Recently Explored */}
            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 space-y-12">
              <div className="space-y-5">
                <h2 className="text-2xl font-semibold text-white">Hidden Gems & Remote Places</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {hiddenGems.map((d) => (
                    <DestinationCard
                      key={d.id}
                      destination={d}
                      isSaved={savedIds.has(d.id)}
                      onToggleSave={handleToggleSave}
                      onOpen={handleOpenDestination}
                      onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                    />
                  ))}
                </div>
              </div>

              {recentPlaces.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-semibold text-white">Recently Explored</h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {recentPlaces.slice(0, 4).map((d) => (
                      <DestinationCard
                        key={d.id}
                        destination={d}
                        isSaved={savedIds.has(d.id)}
                        onToggleSave={handleToggleSave}
                        onOpen={handleOpenDestination}
                        onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {view === 'explore' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Explore Destinations
              </h1>
              <p className="max-w-2xl text-sm text-slate-300">
                Search any city, state, country, or natural wonder globally to pull five curated recommendations, maps, and safety conditions.
              </p>
              <div className="max-w-2xl">
                <SearchOmnibox
                  onSelectDestination={handleOpenDestination}
                  onSelectCountry={handleOpenCountry}
                  onSelectWorldCountry={handleSelectWorldCountry}
                  onSelectWorldCity={handleSelectWorldCity}
                  onSelectCategory={handleOpenCategory}
                  onSelectIndiaState={handleOpenIndiaState}
                  onLiveWebSearch={handleLiveWebSearch}
                  searchingWeb={searchingWeb}
                  size="compact"
                />
              </div>
            </div>

            {!isPro && <SponsoredBanner onUpgradeClick={() => navigate('pro')} />}

            <div className="flex flex-wrap gap-2">
              {['All', 'India', 'International', 'Nature', 'Historical', 'Hidden Gems'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setExploreFilter(tab)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    exploreFilter === tab
                      ? 'bg-[#14B8A6] text-[#07111F] font-semibold'
                      : 'border border-slate-400/15 bg-[#0D1B2E] text-slate-300 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {exploredDestinations.map((d) => (
                <DestinationCard
                  key={d.id}
                  destination={d}
                  isSaved={savedIds.has(d.id)}
                  onToggleSave={handleToggleSave}
                  onOpen={handleOpenDestination}
                  onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                />
              ))}
            </div>
          </div>
        )}

        {view === 'india' && (
          <div className="space-y-6">
            {!isPro && (
              <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
                <SponsoredBanner onUpgradeClick={() => navigate('pro')} />
              </div>
            )}
            <IndiaExploreView
              indiaDestinations={indiaAll}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onOpenDestination={handleOpenDestination}
              onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
              onDiscoverCity={handleLiveWebSearch}
            />
          </div>
        )}

        {view === 'world' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  World Atlas — {ALL_WORLD_COUNTRIES.length} Countries
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">
                  Explore all {ALL_WORLD_COUNTRIES.length} UN-recognized countries across all six inhabited continents. Click any country or city to view real photos, five top attractions, maps, and safety notes.
                </p>
              </div>
              <div className="relative w-full sm:w-80 shrink-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={worldCountryQuery}
                  onChange={(e) => setWorldCountryQuery(e.target.value)}
                  placeholder="Filter any country, capital, or city..."
                  aria-label="Filter any country, capital, or city"
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0D1B2E] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            {!isPro && <SponsoredBanner onUpgradeClick={() => navigate('pro')} />}

            <div className="flex flex-wrap gap-2">
              {CONTINENTS.map((cont) => {
                const count = ALL_WORLD_COUNTRIES.filter((c) => c.continent === cont.id).length;
                return (
                  <button
                    key={cont.id}
                    type="button"
                    onClick={() => {
                      setWorldContinent(cont.id);
                      setWorldCountryQuery('');
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      worldContinent === cont.id && !worldCountryQuery.trim()
                        ? 'bg-[#38BDF8] text-[#07111F] font-semibold'
                        : 'border border-slate-400/15 bg-[#0D1B2E] text-slate-300 hover:text-white'
                    }`}
                  >
                    {cont.name} ({count})
                  </button>
                );
              })}
            </div>

            {/* Deep Curated Country Profiles (when not filtered out) */}
            {!worldCountryQuery.trim() && COUNTRIES.some((c) => c.continent === worldContinent) && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold text-white">
                  In-Depth Guides in {worldContinent}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {COUNTRIES.filter((c) => c.continent === worldContinent).map((country) => (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => handleOpenCountry(country)}
                      className="group overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E] text-left transition-colors hover:border-[#2DD4BF]/50 hover:bg-[#11223A] cursor-pointer flex flex-col sm:flex-row"
                    >
                      <div className="sm:w-44 shrink-0">
                        <DestinationArtwork
                          alt={country.name}
                          biome={country.biome}
                          photoQuery={country.name}
                          className="h-36 sm:h-full w-full"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                            <span>{country.continent}</span>
                            <span>Capital: {country.capital}</span>
                          </div>
                          <h3 className="mt-1 text-lg font-semibold text-white group-hover:text-[#5EEAD4]">
                            {country.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-3">
                            {country.overview}
                          </p>
                        </div>
                        <div className="mt-3 text-xs text-[#5EEAD4]">
                          {country.majorCities.slice(0, 4).join(' · ')}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Complete 195-Country Directory */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold text-white">
                  {worldCountryQuery.trim()
                    ? `Matching Countries (${filteredWorldCountries.length})`
                    : `All Countries in ${worldContinent} (${filteredWorldCountries.length})`}
                </h2>
                <span className="text-xs text-slate-400">
                  Click any city chip to pull its 5 top places live
                </span>
              </div>

              {filteredWorldCountries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/50 p-8 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    No country matched “{worldCountryQuery}” directly.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleLiveWebSearch(worldCountryQuery)}
                    className="rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
                  >
                    Discover “{worldCountryQuery}” live on the web
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredWorldCountries.map((country) => (
                    <div
                      key={country.name}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E] transition-colors hover:border-[#38BDF8]/45"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectWorldCountry(country)}
                        className="relative h-32 w-full overflow-hidden text-left cursor-pointer group"
                      >
                        <DestinationArtwork
                          alt={country.name}
                          biome={country.biome}
                          photoQuery={`${country.capital} ${country.name}`}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2E] via-transparent to-transparent" />
                      </button>
                      <div className="flex flex-1 flex-col p-4 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSelectWorldCountry(country)}
                          className="text-left cursor-pointer group"
                        >
                          <div className="text-[11px] text-slate-400">
                            {country.continent} · Capital: {country.capital}
                          </div>
                          <h3 className="mt-0.5 text-base font-semibold text-white group-hover:text-[#5EEAD4]">
                            {country.name}
                          </h3>
                        </button>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {country.majorCities.slice(0, 4).map((city) => (
                            <button
                              key={city}
                              type="button"
                              onClick={() => void handleLiveWebSearch(`${city}, ${country.name}`)}
                              className="rounded-md border border-slate-400/15 bg-[#07111F] px-2 py-1 text-[11px] text-slate-300 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] cursor-pointer"
                            >
                              {city}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {!worldCountryQuery.trim() && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold text-white">Featured Cities in {worldContinent}</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {DESTINATIONS.filter((d) => d.continent === worldContinent).map((d) => (
                    <DestinationCard
                      key={d.id}
                      destination={d}
                      isSaved={savedIds.has(d.id)}
                      onToggleSave={handleToggleSave}
                      onOpen={handleOpenDestination}
                      onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                    />
                  ))}
                </div>
              </section>
            )}

            <div className="border-t border-slate-400/15 pt-10">
              <WorldCitiesDirectory
                onSelectCity={handleSelectWorldCity}
                onDiscoverLive={(query) => void handleLiveWebSearch(query)}
              />
            </div>
          </div>
        )}

        {view === 'categories' && (
          <div className="space-y-6">
            {!isPro && (
              <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
                <SponsoredBanner onUpgradeClick={() => navigate('pro')} />
              </div>
            )}
            <CategoriesView
              destinations={DESTINATIONS}
              savedIds={savedIds}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              onToggleSave={handleToggleSave}
              onOpenDestination={handleOpenDestination}
              onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
              onDiscoverCategory={handleLiveWebSearch}
            />
          </div>
        )}

        {view === 'map' && (
          <LiveMapPage destinations={DESTINATIONS} onOpenDestination={handleOpenDestination} />
        )}

        {view === 'hotels' && (
          <HotelsView
            user={user}
            hotels={hotels}
            myBookings={myBookings}
            paymentConfig={paymentConfig}
            loading={hotelsLoading}
            onRefresh={() => void refreshHotelsAndBookings()}
            onRegisterHotel={() => navigate('register-hotel')}
            onRequireSignIn={() => setAuthModalOpen(true)}
          />
        )}

        {view === 'register-hotel' && (
          <HotelRegistrationView
            user={user}
            myHotels={myHotels}
            onHotelsChanged={() => void refreshHotelsAndBookings()}
            onRequireSignIn={() => setAuthModalOpen(true)}
            onBrowseHotels={() => navigate('hotels')}
          />
        )}

        {view === 'maker' && (
          <MakerPanelView
            user={user}
            paymentConfig={paymentConfig}
            hotels={hotels}
            myBookings={myBookings}
            makerToken={makerToken}
            onSetMakerToken={setMakerToken}
            onSiteLockChanged={setSiteLocked}
            onRequireSignIn={() => setAuthModalOpen(true)}
          />
        )}

        {view === 'planner' && (
          <TripPlannerView
            initialDestination={plannerInitialDest}
            savedTrips={savedTrips}
            tier={subscription.tier}
            onSaveTrip={handleSaveTrip}
            onDeleteTrip={handleDeleteTrip}
            onUpgradeClick={() => navigate('pro')}
          />
        )}

        {view === 'pro' && (
          <ProMembershipView
            tier={subscription.tier}
            aiUsedToday={aiUsage.count}
            savedCount={savedPlaces.length}
            tripsCount={savedTrips.length}
            offlineCount={offlineGuides.length}
            paymentConfig={paymentConfig}
            customerName={user?.displayName || undefined}
            customerEmail={user?.email || undefined}
            onActivatePro={handleActivatePro}
            onSwitchToFree={handleDowngradeFree}
          />
        )}

        {view === 'saved' && (
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Saved Places
                </h1>
                <p className="mt-2 text-sm text-slate-300">
                  {isPro
                    ? `Unlimited bookmarks enabled · ${savedPlaces.length} saved destinations.`
                    : `Free plan: ${savedPlaces.length} / ${FREE_SAVED_PLACES_LIMIT} saved destinations. Upgrade to Pro for unlimited bookmarks & offline guides.`}
                </p>
              </div>
              {!isPro && (
                <button
                  type="button"
                  onClick={() => navigate('pro')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-amber-300 whitespace-nowrap cursor-pointer"
                >
                  <Crown className="h-3.5 w-3.5" />
                  Upgrade ₹{PRO_PRICE_INR}/mo
                </button>
              )}
            </div>

            {savedPlaces.length === 0 ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/50 p-10 text-center">
                <Heart className="h-8 w-8 text-rose-400/80" />
                <h2 className="mt-3 text-lg font-semibold text-white">No saved destinations yet</h2>
                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  Tap the heart icon on any destination card or city page to keep it here for quick planning.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="mt-5 rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
                >
                  Explore destinations
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedPlaces.map((d) => (
                  <DestinationCard
                    key={d.id}
                    destination={d}
                    isSaved={true}
                    onToggleSave={handleToggleSave}
                    onOpen={handleOpenDestination}
                    onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                  />
                ))}
              </div>
            )}

            {/* Offline Saved Guides (Pro Feature) */}
            <section className="space-y-4 border-t border-slate-400/15 pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <WifiOff className="h-5 w-5 text-amber-300" />
                  <h2 className="text-xl font-semibold text-white">Offline Saved Guides</h2>
                  <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                    Pro
                  </span>
                </div>
                {isPro && (
                  <span className="text-xs text-slate-400 tabular-nums">
                    {offlineGuides.length} cached locally
                  </span>
                )}
              </div>

              {!isPro ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-amber-100">
                    Cache full city guides—including all five recommended spots, maps metadata, and safety sheets—for offline reading in your browser with TRAVELVERSE Pro.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('pro')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Unlock Pro
                  </button>
                </div>
              ) : offlineGuides.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Open any city page and tap “Save offline” to store its full guide in your browser cache.
                </p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {offlineGuides.map((d) => (
                    <DestinationCard
                      key={`offline-${d.id}`}
                      destination={d}
                      isSaved={savedIds.has(d.id)}
                      onToggleSave={handleToggleSave}
                      onOpen={handleOpenDestination}
                      onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {view === 'city' && activeDestination && (
          <CityDetailView
            destination={activeDestination}
            isSaved={savedIds.has(activeDestination.id)}
            isOfflineCached={offlineIds.has(activeDestination.id)}
            tier={subscription.tier}
            reviews={reviews}
            onBack={() => navigate('explore')}
            onToggleSave={handleToggleSave}
            onToggleOffline={handleToggleOffline}
            onUpgradeClick={() => navigate('pro')}
            onOpenVideo={(name, subtitle) => setVideoModal({ open: true, name, subtitle })}
            onPlanTripTo={(destName) => {
              setPlannerInitialDest(destName);
              navigate('planner');
            }}
            onAskAI={(label) => {
              setAiContext(label);
              setAiOpen(true);
            }}
            onAddReview={handleAddReview}
            onDeleteReview={handleDeleteReview}
            onLoadLiveGuide={(query) => void handleLiveWebSearch(query)}
            loadingLiveGuide={searchingWeb}
          />
        )}

        {view === 'country' && activeCountry && (
          <CountryDetailView
            country={activeCountry}
            matchingDestinations={DESTINATIONS.filter(
              (d) => d.country.toLowerCase() === activeCountry.name.toLowerCase()
            )}
            onBack={() => navigate('world')}
            onOpenDestination={handleOpenDestination}
            onDiscoverCity={handleLiveWebSearch}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-auto border-t border-slate-400/15 bg-[#050C17]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5 space-y-2">
              <div className="font-display text-lg font-bold tracking-[0.14em] text-white">
                TRAVELVERSE
              </div>
              <p className="text-sm text-slate-400 max-w-sm">
                Explore Beyond Boundaries. Always verify official weather, safety advisories, entry permits, prices, and transport schedules prior to travel.
              </p>
            </div>
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
              <div className="space-y-2">
                <div className="font-semibold text-white">Discover</div>
                <div className="flex flex-col items-start gap-1.5 text-slate-400">
                  <button type="button" onClick={() => navigate('home')} className="hover:text-white cursor-pointer">Home</button>
                  <button type="button" onClick={() => navigate('explore')} className="hover:text-white cursor-pointer">Explore</button>
                  <button type="button" onClick={() => navigate('india')} className="hover:text-white cursor-pointer">India Atlas</button>
                  <button type="button" onClick={() => navigate('world')} className="hover:text-white cursor-pointer">World Atlas</button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="font-semibold text-white">Tools</div>
                <div className="flex flex-col items-start gap-1.5 text-slate-400">
                  <button type="button" onClick={() => navigate('categories')} className="hover:text-white cursor-pointer">112 Categories</button>
                  <button type="button" onClick={() => navigate('map')} className="hover:text-white cursor-pointer">Live Map</button>
                  <button type="button" onClick={() => navigate('planner')} className="hover:text-white cursor-pointer">Trip Planner</button>
                  <button type="button" onClick={() => navigate('saved')} className="hover:text-white cursor-pointer">Saved Places</button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="font-semibold text-white">Assistance</div>
                <div className="flex flex-col items-start gap-1.5 text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      setAiContext('Footer travel help');
                      setAiOpen(true);
                    }}
                    className="hover:text-white cursor-pointer"
                  >
                    AI Assistant ({isPro ? 'Unlimited' : `${Math.max(0, FREE_DAILY_AI_LIMIT - aiUsage.count)}/${FREE_DAILY_AI_LIMIT} today`})
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('pro')}
                    className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    TRAVELVERSE Pro (₹{PRO_PRICE_INR}/mo)
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Compass className="h-3.5 w-3.5" />
                    Map data © OSM & Google Maps
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Landmark className="h-3.5 w-3.5" />
                    Advisories require official check
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-400/10 pt-6 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} TRAVELVERSE.</span>
            <span>User reviews, saved places, trips, and Pro preview persist locally in your browser.</span>
          </div>
        </div>
      </footer>

      {/* Floating AI Travel Assistant Button */}
      <button
        type="button"
        onClick={() => {
          setAiContext(
            view === 'city' && activeDestination
              ? `${activeDestination.name}, ${activeDestination.country}`
              : view === 'country' && activeCountry
              ? activeCountry.name
              : `TRAVELVERSE ${view}`
          );
          setAiOpen(true);
        }}
        aria-label="Open AI Travel Assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#14B8A6] px-4 py-3 text-sm font-semibold text-[#07111F] shadow-xl shadow-black/40 transition-transform duration-150 hover:scale-105 hover:bg-[#2DD4BF] cursor-pointer"
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">AI Assistant</span>
      </button>

      {/* Modals & Drawers */}
      <AIAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        contextLabel={aiContext}
        tier={subscription.tier}
        aiUsedToday={aiUsage.count}
        onConsumeAiQuestion={handleConsumeAiQuestion}
        onUpgradeClick={() => {
          setAiOpen(false);
          navigate('pro');
        }}
      />
      <VideoModal
        open={videoModal.open}
        placeName={videoModal.name}
        subtitle={videoModal.subtitle}
        onClose={() => setVideoModal({ open: false, name: '' })}
      />
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
      {nearbyPlaces.length > 0 && view === 'home' && (
        <div className="fixed bottom-5 left-5 z-30 max-w-xs rounded-2xl border border-[#2DD4BF]/35 bg-[#0D1B2E]/95 p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#5EEAD4]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              Nearby ({nearbyPlaces.length})
            </span>
            <button
              type="button"
              onClick={() => setNearbyPlaces([])}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Hide nearby list"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto pr-1">
            {nearbyPlaces.slice(0, 6).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => void handleLiveWebSearch(p.name)}
                className="flex w-full items-center justify-between gap-2 rounded-lg bg-[#07111F] px-2.5 py-1.5 text-left text-[11px] hover:border-[#2DD4BF]/40 border border-transparent cursor-pointer"
              >
                <span className="truncate text-slate-200">{p.name}</span>
                <span className="shrink-0 font-mono text-slate-400 tabular-nums">
                  {p.distanceKm} km
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
