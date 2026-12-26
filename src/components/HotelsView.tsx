import { useMemo, useState } from 'react';
import { Building2, CalendarDays, MapPin, Plus, Search, Ticket, XCircle } from 'lucide-react';
import type { User } from 'firebase/auth';
import { cancelBookingRecord } from '../lib/firebase';
import type { HotelBooking, HotelListing, PaymentConfig } from '../types/travel';
import { DestinationArtwork } from './DestinationArtwork';
import { HotelBookingModal } from './HotelBookingModal';

interface HotelsViewProps {
  user: User | null;
  hotels: HotelListing[];
  myBookings: HotelBooking[];
  paymentConfig: PaymentConfig;
  loading: boolean;
  onRefresh: () => void;
  onRegisterHotel: () => void;
  onRequireSignIn: () => void;
}

export function HotelsView({
  user,
  hotels,
  myBookings,
  paymentConfig,
  loading,
  onRefresh,
  onRegisterHotel,
  onRequireSignIn,
}: HotelsViewProps) {
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [bookingHotel, setBookingHotel] = useState<HotelListing | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const max = Number(maxPrice);
    return hotels.filter((h) => {
      if (q) {
        const hay = `${h.name} ${h.city} ${h.country} ${h.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (maxPrice && Number.isFinite(max) && max > 0 && h.pricePerNightInr > max) {
        return false;
      }
      return true;
    });
  }, [hotels, query, maxPrice]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Registered Hotels & Stays
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Browse verified partner hotels with live ₹ per night rates and confirm bookings with ticket receipts. Hotel owners can list their property in seconds.
          </p>
        </div>
        <button
          type="button"
          onClick={onRegisterHotel}
          className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Register Your Hotel
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hotel name, city, or country..."
            aria-label="Search hotels"
            className="w-full rounded-xl border border-slate-400/20 bg-[#0D1B2E] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-[#2DD4BF] focus:outline-none"
          />
        </div>
        <input
          type="number"
          min={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max ₹ / night"
          aria-label="Maximum rate per night"
          className="w-full sm:w-44 rounded-xl border border-slate-400/20 bg-[#0D1B2E] px-3 py-2.5 text-sm text-white placeholder-slate-400 tabular-nums focus:border-[#2DD4BF] focus:outline-none"
        />
      </div>

      {/* Listings */}
      {loading ? (
        <div className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-12 text-center text-sm text-slate-400">
          Loading registered hotels...
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/50 p-10 text-center space-y-3">
          <Building2 className="h-9 w-9 text-[#2DD4BF]" />
          <h2 className="text-lg font-semibold text-white">No hotels listed yet</h2>
          <p className="max-w-md text-sm text-slate-400">
            Be the first hotel partner to register a property with your ₹ per night rate and accept bookings from travelers.
          </p>
          <button
            type="button"
            onClick={onRegisterHotel}
            className="rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
          >
            Register a Hotel
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((hotel) => (
            <article
              key={hotel.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E] transition-colors hover:border-[#2DD4BF]/50"
            >
              <div className="relative">
                <DestinationArtwork
                  src={hotel.imageUrl}
                  photoQuery={`${hotel.city} ${hotel.country} hotel`}
                  alt={hotel.name}
                  biome="urban"
                  className="aspect-[16/10] w-full"
                />
                <div className="absolute right-3 top-3 rounded-lg bg-[#07111F]/90 px-2.5 py-1 text-xs font-bold text-[#5EEAD4] backdrop-blur-sm tabular-nums">
                  ₹{hotel.pricePerNightInr.toLocaleString('en-IN')} / night
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-[#2DD4BF]" />
                    <span>
                      {hotel.city}, {hotel.country}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-white">{hotel.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-2">
                    {hotel.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {hotel.amenities.slice(0, 4).map((a) => (
                      <span
                        key={a}
                        className="rounded-md bg-[#07111F] px-2 py-0.5 text-[11px] text-slate-300 border border-slate-400/10"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-400/10 pt-3">
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {hotel.roomsAvailable} rooms · In {hotel.checkInTime}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        onRequireSignIn();
                      } else {
                        setBookingHotel(hotel);
                      }
                    }}
                    className="rounded-lg bg-[#14B8A6] px-3.5 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
                  >
                    Book Hotel
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* User's Bookings & Tickets */}
      {user && myBookings.length > 0 && (
        <section className="space-y-4 border-t border-slate-400/15 pt-8">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-[#2DD4BF]" />
            <h2 className="text-xl font-semibold text-white">Your Hotel Bookings & Tickets</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#5EEAD4]">{b.ticketCode}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      b.bookingStatus === 'cancelled'
                        ? 'bg-rose-500/15 text-rose-300'
                        : b.paymentStatus === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    {b.bookingStatus} · {b.paymentStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-base font-semibold text-white">{b.hotelName}</div>
                <div className="flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                  <CalendarDays className="h-3.5 w-3.5 text-[#38BDF8]" />
                  {b.checkInDate} → {b.checkOutDate} · {b.nights}N · {b.rooms}R · ₹
                  {b.totalInr.toLocaleString('en-IN')}
                </div>
                {b.bookingStatus !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await cancelBookingRecord(b.id);
                      onRefresh();
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-rose-300 hover:underline cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel booking
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <HotelBookingModal
        hotel={bookingHotel}
        user={user}
        paymentConfig={paymentConfig}
        onClose={() => setBookingHotel(null)}
        onRequireSignIn={onRequireSignIn}
        onBooked={() => onRefresh()}
      />
    </div>
  );
}
