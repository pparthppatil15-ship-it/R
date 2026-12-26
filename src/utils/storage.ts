import type {
  DailyAiUsage,
  Destination,
  SavedTrip,
  SubscriptionState,
  UserReview,
} from '../types/travel';

export const FREE_DAILY_AI_LIMIT = 10;
export const FREE_SAVED_PLACES_LIMIT = 10;
export const FREE_SAVED_TRIPS_LIMIT = 2;
export const PRO_PRICE_INR = 100;

const KEYS = {
  savedPlaces: 'travelverse_saved_places_v2',
  recentPlaces: 'travelverse_recent_places_v2',
  reviews: 'travelverse_reviews_v2',
  savedTrips: 'travelverse_saved_trips_v2',
  subscription: 'travelverse_subscription_v1',
  aiUsage: 'travelverse_ai_usage_v1',
  offlineGuides: 'travelverse_offline_guides_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadSavedDestinations(): Destination[] {
  return safeRead<Destination[]>(KEYS.savedPlaces, []);
}

export function saveDestinations(list: Destination[]): void {
  const seen = new Set<string>();
  const unique = list.filter((d) => {
    if (seen.has(d.id)) return false;
    seen.add(d.id);
    return true;
  });
  safeWrite(KEYS.savedPlaces, unique);
}

export function loadRecentDestinations(): Destination[] {
  return safeRead<Destination[]>(KEYS.recentPlaces, []);
}

export function recordRecentDestination(dest: Destination): Destination[] {
  const existing = loadRecentDestinations().filter((d) => d.id !== dest.id);
  const next = [dest, ...existing].slice(0, 8);
  safeWrite(KEYS.recentPlaces, next);
  return next;
}

export function loadReviews(): UserReview[] {
  return safeRead<UserReview[]>(KEYS.reviews, []);
}

export function saveReviews(reviews: UserReview[]): void {
  safeWrite(KEYS.reviews, reviews);
}

export function loadSavedTrips(): SavedTrip[] {
  return safeRead<SavedTrip[]>(KEYS.savedTrips, []);
}

export function saveTrips(trips: SavedTrip[]): void {
  safeWrite(KEYS.savedTrips, trips);
}

export function loadSubscription(): SubscriptionState {
  return safeRead<SubscriptionState>(KEYS.subscription, { tier: 'free' });
}

export function saveSubscription(sub: SubscriptionState): void {
  safeWrite(KEYS.subscription, sub);
}

export function loadDailyAiUsage(): DailyAiUsage {
  const today = todayKey();
  const current = safeRead<DailyAiUsage>(KEYS.aiUsage, { date: today, count: 0 });
  if (current.date !== today) {
    return { date: today, count: 0 };
  }
  return current;
}

export function incrementDailyAiUsage(): DailyAiUsage {
  const current = loadDailyAiUsage();
  const next: DailyAiUsage = { date: todayKey(), count: current.count + 1 };
  safeWrite(KEYS.aiUsage, next);
  return next;
}

export function loadOfflineGuides(): Destination[] {
  return safeRead<Destination[]>(KEYS.offlineGuides, []);
}

export function saveOfflineGuides(guides: Destination[]): void {
  const seen = new Set<string>();
  const unique = guides.filter((g) => {
    if (seen.has(g.id)) return false;
    seen.add(g.id);
    return true;
  });
  safeWrite(KEYS.offlineGuides, unique);
}
