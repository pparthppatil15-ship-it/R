import { useState } from 'react';
import { Building2, CheckCircle2, Loader2, Pause, Play, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  createHotelListing,
  deleteHotelListing,
  toggleHotelStatus,
} from '../lib/firebase';
import type { HotelListing } from '../types/travel';

interface HotelRegistrationViewProps {
  user: User | null;
  myHotels: HotelListing[];
  onHotelsChanged: () => void;
  onRequireSignIn: () => void;
  onBrowseHotels: () => void;
}

const AMENITY_CHOICES = [
  'Free Wi-Fi',
  'Breakfast',
  'Parking',
  'AC Rooms',
  'Pool',
  'Restaurant',
  'Airport Pickup',
  'Family Rooms',
  '24h Desk',
  'Pet Friendly',
];

export function HotelRegistrationView({
  user,
  myHotels,
  onHotelsChanged,
  onRequireSignIn,
  onBrowseHotels,
}: HotelRegistrationViewProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [address, setAddress] = useState('');
  const [pricePerNightInr, setPricePerNightInr] = useState('2500');
  const [roomsAvailable, setRoomsAvailable] = useState('10');
  const [roomType, setRoomType] = useState('Deluxe Double');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [amenities, setAmenities] = useState<string[]>(['Free Wi-Fi', 'Breakfast', 'AC Rooms']);

  const [managerName, setManagerName] = useState(user?.displayName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : prev.length < 10 ? [...prev, item] : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!user) {
      onRequireSignIn();
      return;
    }

    const rate = Number(pricePerNightInr);
    const rooms = Number(roomsAvailable);
    if (name.trim().length < 2 || city.trim().length < 2 || country.trim().length < 2) {
      setError('Please enter hotel name, city, and country.');
      return;
    }
    if (address.trim().length < 4 || description.trim().length < 10) {
      setError('Please provide the address and at least a short description (10+ characters).');
      return;
    }
    if (!Number.isFinite(rate) || rate < 100 || rate > 500000) {
      setError('Rate per night must be between ₹100 and ₹5,00,000.');
      return;
    }
    if (!Number.isFinite(rooms) || rooms < 0 || rooms > 5000) {
      setError('Available rooms must be between 0 and 5,000.');
      return;
    }
    if (contactPhone.trim().length < 6 || contactEmail.trim().length < 3 || managerName.trim().length < 2) {
      setError('Please provide private manager contact details (stored securely, visible only to you & the site maker).');
      return;
    }
    if (imageUrl.trim() && !imageUrl.trim().startsWith('https://')) {
      setError('Optional photo URL must start with https://');
      return;
    }

    setBusy(true);
    try {
      await createHotelListing({
        name,
        city,
        country,
        address,
        description,
        pricePerNightInr: rate,
        roomsAvailable: rooms,
        roomType,
        checkInTime,
        checkOutTime,
        amenities,
        imageUrl: imageUrl.trim() || undefined,
        managerName,
        contactEmail,
        contactPhone,
      });

      setName('');
      setAddress('');
      setDescription('');
      setImageUrl('');
      setSuccess('Your hotel is registered and live for travelers to browse and book!');
      onHotelsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register hotel right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5EEAD4]">
            <Building2 className="h-4 w-4" />
            Hotel Partner Portal
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Register Your Hotel
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            List your property with your ₹ per night rate, rooms, amenities, and check-in rules. Private contact details are isolated strictly to your account and the site maker.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseHotels}
          className="rounded-xl border border-slate-400/20 px-4 py-2 text-xs font-medium text-slate-200 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] whitespace-nowrap cursor-pointer"
        >
          Browse all hotels →
        </button>
      </div>

      {!user && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-100">
            Please log in or create an account to register and manage your hotel listings.
          </p>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap cursor-pointer"
          >
            Login / Sign Up
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6 sm:p-8 space-y-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-name">
              Hotel / Property Name *
            </label>
            <input
              id="ht-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Lakeview Heritage Residency"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-city">
              City *
            </label>
            <input
              id="ht-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bhopal"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-country">
              Country *
            </label>
            <input
              id="ht-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. India"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-addr">
              Street Address / Area *
            </label>
            <input
              id="ht-addr"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Near Upper Lake Promenade, VIP Road"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-price">
              Rate per Night (₹ INR) *
            </label>
            <input
              id="ht-price"
              type="number"
              min={100}
              max={500000}
              value={pricePerNightInr}
              onChange={(e) => setPricePerNightInr(e.target.value)}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-rooms">
              Available Rooms *
            </label>
            <input
              id="ht-rooms"
              type="number"
              min={0}
              max={5000}
              value={roomsAvailable}
              onChange={(e) => setRoomsAvailable(e.target.value)}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-type">
              Primary Room Type
            </label>
            <input
              id="ht-type"
              type="text"
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              placeholder="Deluxe Double / Suite"
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-in">
                Check-in
              </label>
              <input
                id="ht-in"
                type="text"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-out">
                Check-out
              </label>
              <input
                id="ht-out"
                type="text"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-desc">
              Property Description *
            </label>
            <textarea
              id="ht-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe room views, proximity to landmarks, policies, and highlights..."
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-img">
              Photo URL (optional, HTTPS only — otherwise a real city photo is fetched automatically)
            </label>
            <input
              id="ht-img"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs text-slate-300">Amenities (up to 10)</span>
          <div className="flex flex-wrap gap-2">
            {AMENITY_CHOICES.map((a) => {
              const active = amenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    active
                      ? 'border-[#2DD4BF] bg-[#14B8A6]/15 text-[#5EEAD4]'
                      : 'border-slate-400/15 bg-[#07111F] text-slate-400 hover:text-white'
                  }`}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-400/15 pt-5 space-y-4">
          <div className="text-xs font-medium text-[#5EEAD4]">
            Private Hotel Contact Info (encrypted in isolated sub-record; never shown publicly)
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-mgr">
                Manager Name *
              </label>
              <input
                id="ht-mgr"
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-email">
                Contact Email *
              </label>
              <input
                id="ht-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="ht-phone">
                Contact Phone *
              </label>
              <input
                id="ht-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}
        {success && (
          <p className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-6 py-3 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {user ? 'Publish Hotel Listing' : 'Sign In to Publish Hotel'}
        </button>
      </form>

      {myHotels.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Your Registered Hotels</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {myHotels.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">
                      {h.city}, {h.country}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        h.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {h.status}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-white">{h.name}</h3>
                  <div className="mt-1 text-sm font-semibold text-[#5EEAD4] tabular-nums">
                    ₹{h.pricePerNightInr.toLocaleString('en-IN')} / night · {h.roomsAvailable} rooms
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-slate-400/10 pt-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleHotelStatus(h, h.status === 'active' ? 'paused' : 'active');
                      onHotelsChanged();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-1.5 text-xs text-slate-200 hover:border-[#2DD4BF]/50 cursor-pointer"
                  >
                    {h.status === 'active' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {h.status === 'active' ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteHotelListing(h.id);
                      onHotelsChanged();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
