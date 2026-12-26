import { useMemo, useState } from 'react';
import {
  Anchor,
  Award,
  Bike,
  Binoculars,
  BookOpen,
  Building2,
  Camera,
  Car,
  Castle,
  CircleDot,
  Columns,
  Compass,
  Crown,
  Droplets,
  Eye,
  Feather,
  Fish,
  Flag,
  Flame,
  FlaskConical,
  Flower2,
  Footprints,
  Gem,
  Globe,
  Heart,
  Home,
  Landmark,
  Layers,
  Leaf,
  Moon,
  Mountain,
  MountainSnow,
  Music,
  Navigation,
  Palette,
  Palmtree,
  Route,
  Search,
  Shell,
  Shield,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Telescope,
  Tent,
  Thermometer,
  TrainFront,
  Trees,
  Trophy,
  Umbrella,
  User,
  Users,
  Utensils,
  Waves,
  Wind,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS } from '../data/categories';
import type { CategoryItem, Destination } from '../types/travel';
import { DestinationCard } from './DestinationCard';

function CategoryIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  const icons: Record<string, typeof Compass> = {
    mountain: Mountain,
    'mountain-snow': MountainSnow,
    snowflake: Snowflake,
    trees: Trees,
    layers: Layers,
    flame: Flame,
    compass: Compass,
    'circle-dot': CircleDot,
    sun: Sun,
    waves: Waves,
    gem: Gem,
    route: Route,
    sparkles: Sparkles,
    thermometer: Thermometer,
    flag: Flag,
    flower: Flower2,
    droplets: Droplets,
    palmtree: Palmtree,
    umbrella: Umbrella,
    fish: Fish,
    anchor: Anchor,
    leaf: Leaf,
    landmark: Landmark,
    shell: Shell,
    navigation: Navigation,
    shield: Shield,
    binoculars: Binoculars,
    feather: Feather,
    footprints: Footprints,
    award: Award,
    castle: Castle,
    crown: Crown,
    building: Building2,
    columns: Columns,
    home: Home,
    tent: Tent,
    wind: Wind,
    bike: Bike,
    moon: Moon,
    utensils: Utensils,
    'shopping-bag': ShoppingBag,
    globe: Globe,
    palette: Palette,
    music: Music,
    car: Car,
    train: TrainFront,
    camera: Camera,
    eye: Eye,
    telescope: Telescope,
    flask: FlaskConical,
    trophy: Trophy,
    'book-open': BookOpen,
    heart: Heart,
    user: User,
    users: Users,
  };
  const Icon = icons[iconKey] ?? Compass;
  return <Icon className={className} />;
}

interface CategoriesViewProps {
  destinations: Destination[];
  savedIds: Set<string>;
  selectedCategoryId?: string | null;
  onSelectCategory: (catId: string | null) => void;
  onToggleSave: (dest: Destination) => void;
  onOpenDestination: (dest: Destination) => void;
  onOpenVideo: (placeName: string, subtitle?: string) => void;
  onDiscoverCategory: (query: string) => void;
}

export function CategoriesView({
  destinations,
  savedIds,
  selectedCategoryId = null,
  onSelectCategory,
  onToggleSave,
  onOpenDestination,
  onOpenVideo,
  onDiscoverCategory,
}: CategoriesViewProps) {
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('All');

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATEGORIES.filter((cat) => {
      if (activeGroup !== 'All' && cat.group !== activeGroup) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.group.toLowerCase().includes(q)
      );
    });
  }, [search, activeGroup]);

  const activeCategory: CategoryItem | undefined = selectedCategoryId
    ? CATEGORIES.find((c) => c.id === selectedCategoryId)
    : undefined;

  const matchedDestinations = useMemo(() => {
    if (!activeCategory) return [];
    return destinations.filter((d) => d.categories.includes(activeCategory.id));
  }, [activeCategory, destinations]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Explore {CATEGORIES.length} Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Browse landforms, coasts, wildlife habitats, heritage architecture, adventure routes, food cultures, and observatories.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter categories..."
            aria-label="Filter categories"
            className="w-full rounded-xl border border-slate-400/20 bg-[#0D1B2E] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#2DD4BF] focus:outline-none"
          />
        </div>
      </div>

      {/* Group filter buttons */}
      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORY_GROUPS].map((group) => {
          const active = activeGroup === group;
          return (
            <button
              key={group}
              type="button"
              onClick={() => {
                setActiveGroup(group);
                onSelectCategory(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#14B8A6] text-[#07111F] font-semibold'
                  : 'bg-[#0D1B2E] text-slate-300 border border-slate-400/15 hover:text-white'
              }`}
            >
              {group}
            </button>
          );
        })}
      </div>

      {/* Active Category Details */}
      {activeCategory && (
        <section className="rounded-2xl border border-[#2DD4BF]/30 bg-[#0D1B2E] p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#2DD4BF]">
                <CategoryIcon iconKey={activeCategory.iconKey} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-semibold text-white">{activeCategory.name}</h2>
                <p className="text-xs text-slate-400">
                  {activeCategory.group} · {activeCategory.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDiscoverCategory(`famous ${activeCategory.name} destination worldwide`)}
                className="rounded-lg bg-[#14B8A6] px-3.5 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap cursor-pointer"
              >
                Discover more live
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="rounded-lg border border-slate-400/20 px-3 py-2 text-xs text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          {matchedDestinations.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matchedDestinations.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  isSaved={savedIds.has(dest.id)}
                  onToggleSave={onToggleSave}
                  onOpen={onOpenDestination}
                  onOpenVideo={onOpenVideo}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No destinations in the starter atlas are tagged under {activeCategory.name} yet. Click “Discover more live” to search the web for real destinations in this category.
            </p>
          )}
        </section>
      )}

      {/* Grid of all matching categories */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-400/20 p-10 text-center text-sm text-slate-400">
          No categories matched “{search}”. Try clearing the filter.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredCategories.map((cat) => {
            const count = destinations.filter((d) => d.categories.includes(cat.id)).length;
            const selected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(selected ? null : cat.id)}
                className={`group flex items-start gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#2DD4BF] bg-[#14B8A6]/10'
                    : 'border-slate-400/15 bg-[#0D1B2E] hover:border-[#2DD4BF]/45 hover:bg-[#11223A]'
                }`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#07111F] text-[#2DD4BF]">
                  <CategoryIcon iconKey={cat.iconKey} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-white group-hover:text-[#5EEAD4]">
                    {cat.name}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-slate-400">{cat.description}</div>
                  {count > 0 && (
                    <div className="mt-1.5 text-[11px] font-mono text-[#5EEAD4] tabular-nums">
                      {count} curated
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
