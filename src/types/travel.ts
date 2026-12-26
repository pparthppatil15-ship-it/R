export type Continent =
  | 'Asia'
  | 'Europe'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Oceania';

export type SafetyLevel = 'green' | 'yellow' | 'orange' | 'red';

export type BiomeTheme =
  | 'mountain'
  | 'lake'
  | 'coast'
  | 'heritage'
  | 'forest'
  | 'desert'
  | 'island'
  | 'polar'
  | 'urban'
  | 'canyon';

export interface AttractionItem {
  name: string;
  type: string;
  description: string;
  highlight?: string;
  lat?: number;
  lng?: number;
}

export interface SafetyAdvisory {
  level: SafetyLevel;
  summary: string;
  warnings: string[];
  categories?: Array<{ area: string; note: string }>;
  emergencyInfo: string;
  sourceLabel: string;
  lastUpdated: string;
  verified: boolean;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  stateOrRegion: string;
  continent: Continent;
  isIndia: boolean;
  featured?: boolean;
  isHiddenGem?: boolean;
  lat: number;
  lng: number;
  image?: string;
  biome: BiomeTheme;
  summary: string;
  bestSeason: string;
  tags: string[];
  categories: string[];
  recommendedAttractions: AttractionItem[];
  natureSpots: AttractionItem[];
  historicalSpots: AttractionItem[];
  localFood: string[];
  cultureNotes: string;
  travelTips: string[];
  safety: SafetyAdvisory;
  sourceAttribution?: Array<{ url: string; title?: string }>;
  isWebGenerated?: boolean;
}

export interface CountryProfile {
  id: string;
  name: string;
  continent: Continent;
  capital: string;
  overview: string;
  biome: BiomeTheme;
  lat: number;
  lng: number;
  majorCities: string[];
  naturalHighlights: string[];
  historicalHighlights: string[];
  cultureAndFood: string;
  travelInfo: string;
  safety: SafetyAdvisory;
}

export interface IndiaStateProfile {
  id: string;
  name: string;
  kind: 'State' | 'Union Territory';
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'Northeast' | 'Islands';
  capital: string;
  highlightCities: string[];
  signaturePlaces: string[];
  lat: number;
  lng: number;
  summary: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  group:
    | 'Mountains & Landforms'
    | 'Water & Coasts'
    | 'Forests & Wildlife'
    | 'Heritage & Architecture'
    | 'Adventure & Outdoors'
    | 'Culture, Food & Urban'
    | 'Science, Wellness & Specialty';
  iconKey: string;
  description: string;
}

export interface UserReview {
  id: string;
  destinationId: string;
  destinationName: string;
  authorName: string;
  rating: number;
  visitSeason: string;
  title: string;
  comment: string;
  tips?: string;
  createdAt: string;
}

export interface TripStop {
  timeSlot: string;
  place: string;
  category: string;
  notes: string;
  estimatedTravel: string;
}

export interface TripDay {
  dayNumber: number;
  theme: string;
  stops: TripStop[];
  restBreak: string;
}

export interface SavedTrip {
  id: string;
  title: string;
  origin: string;
  destination: string;
  startDate: string;
  daysCount: number;
  travellers: number;
  budget: string;
  preferences: string[];
  overview: string;
  bestApproach: string;
  days: TripDay[];
  precautions: string[];
  disclaimer: string;
  createdAt: string;
}

export type PlanTier = 'free' | 'pro';

export interface SubscriptionState {
  tier: PlanTier;
  activatedAt?: string;
}

export interface DailyAiUsage {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface WorldCountryEntry {
  name: string;
  continent: Continent;
  capital: string;
  majorCities: string[];
  lat: number;
  lng: number;
  biome: BiomeTheme;
}

export interface WorldCityEntry {
  id: string;
  name: string;
  country: string;
  continent: Continent;
  region: string;
  lat?: number;
  lng?: number;
  topPlaces: string[];
}

export interface HotelListing {
  id: string;
  ownerId: string;
  name: string;
  city: string;
  country: string;
  address: string;
  description: string;
  pricePerNightInr: number;
  roomsAvailable: number;
  roomType: string;
  checkInTime: string;
  checkOutTime: string;
  amenities: string[];
  imageUrl?: string;
  status: 'active' | 'paused';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HotelBooking {
  id: string;
  ticketCode: string;
  hotelId: string;
  hotelName: string;
  hotelOwnerId: string;
  guestUid: string;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  rooms: number;
  guests: number;
  totalInr: number;
  paymentProvider: 'razorpay' | 'stripe' | 'pending_gateway';
  paymentRef?: string;
  paymentStatus: 'paid' | 'awaiting_payment' | 'cancelled';
  bookingStatus: 'confirmed' | 'requested' | 'cancelled';
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentConfig {
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  stripeConfigured: boolean;
  activeProvider: 'razorpay' | 'stripe' | null;
  currency: 'INR';
}

export interface WorldSearchResult {
  id: string;
  name: string;
  displayName: string;
  country: string;
  state?: string;
  category: string;
  type: string;
  lat: number;
  lng: number;
}

export interface NearbyOsmPlace {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  distanceKm: number;
}

export type AppView =
  | 'home'
  | 'explore'
  | 'india'
  | 'world'
  | 'categories'
  | 'map'
  | 'hotels'
  | 'register-hotel'
  | 'planner'
  | 'saved'
  | 'pro'
  | 'maker'
  | 'city'
  | 'country';
