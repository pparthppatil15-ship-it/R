import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Loader2,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { createBookingRecord } from '../lib/firebase';
import { startRealPayment } from '../utils/payments';
import type { HotelBooking, HotelListing, PaymentConfig } from '../types/travel';

interface HotelBookingModalProps {
  hotel: HotelListing | null;
  user: User | null;
  paymentConfig: PaymentConfig;
  onClose: () => void;
  onRequireSignIn: () => void;
  onBooked: (booking: HotelBooking) => void;
}

function diffDays(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const ms = b.getTime() - a.getTime();
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function HotelBookingModal({
  hotel,
  user,
  paymentConfig,
  onClose,
  onRequireSignIn,
  onBooked,
}: HotelBookingModalProps) {
  const tomorrow = useMemo(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }, []);
  const dayAfter = useMemo(() => {
    const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }, []);

  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [checkInDate, setCheckInDate] = useState(tomorrow);
  const [checkOutDate, setCheckOutDate] = useState(dayAfter);
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');
  const [confirmSure, setConfirmSure] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    booking: HotelBooking;
    paymentVerified: boolean;
    paymentRef?: string;
  } | null>(null);

  if (!hotel) return null;

  const nights = Math.max(0, diffDays(checkInDate, checkOutDate));
  const subtotal = nights * rooms * hotel.pricePerNightInr;
  const gst = Math.round(subtotal * 0.12);
  const totalInr = subtotal + gst;
  const liveGatewayReady = paymentConfig.razorpayConfigured || paymentConfig.stripeConfigured;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (guestName.trim().length < 2) {
      setError('Please enter the primary guest name.');
      return;
    }
    if (nights < 1 || nights > 60) {
      setError('Check-out date must be at least 1 night after check-in (max 60 nights).');
      return;
    }
    if (!confirmSure) {
      setError('Please check the confirmation warning box to verify you are sure about booking.');
      return;
    }

    setBusy(true);
    try {
      let paymentVerified = false;
      let paymentRef: string | undefined;
      let provider: 'razorpay' | 'stripe' | 'pending_gateway' = 'pending_gateway';

      if (liveGatewayReady) {
        const payRes = await startRealPayment(
          {
            purpose: 'hotel_booking',
            label: `${hotel.name} (${nights}N · ${rooms}R)`,
            nights,
            rooms,
            pricePerNightInr: hotel.pricePerNightInr,
            customerName: guestName,
            customerEmail: user.email || undefined,
          },
          paymentConfig
        );
        if (payRes.redirected) {
          return;
        }
        if (!payRes.paid) {
          setError(payRes.error || 'Payment was not completed.');
          return;
        }
        paymentVerified = true;
        paymentRef = payRes.paymentRef;
        provider = payRes.provider;
      }

      const booking = await createBookingRecord({
        hotel,
        guestName,
        checkInDate,
        checkOutDate,
        nights,
        rooms,
        guests,
        totalInr,
        paymentProvider: provider,
        paymentRef,
        notes,
      });

      onBooked(booking);
      setConfirmedReceipt({ booking, paymentVerified, paymentRef });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Book ${hotel.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-400/20 bg-[#0D1B2E] p-6 shadow-2xl space-y-5 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#5EEAD4]">
              <Building2 className="h-3.5 w-3.5" />
              {hotel.city}, {hotel.country}
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">{hotel.name}</h2>
            <p className="text-xs text-slate-400 tabular-nums">
              ₹{hotel.pricePerNightInr.toLocaleString('en-IN')} / night · {hotel.roomType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedReceipt ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-200 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                {confirmedReceipt.paymentVerified
                  ? 'Payment Verified & Ticket Confirmed'
                  : 'Reservation Ticket Created (Payment Pending Gateway Keys)'}
              </div>
              <div className="font-mono text-lg font-bold text-white tracking-wider">
                {confirmedReceipt.booking.ticketCode}
              </div>
              <div className="text-xs text-slate-200 space-y-1 tabular-nums">
                <div>Guest: {confirmedReceipt.booking.guestName}</div>
                <div>
                  Stay: {confirmedReceipt.booking.checkInDate} → {confirmedReceipt.booking.checkOutDate} (
                  {confirmedReceipt.booking.nights} nights · {confirmedReceipt.booking.rooms} room(s))
                </div>
                <div>Total (incl. 12% GST): ₹{confirmedReceipt.booking.totalInr.toLocaleString('en-IN')}</div>
                {confirmedReceipt.paymentRef && (
                  <div className="text-emerald-300 font-mono text-[11px]">
                    Payment Ref: {confirmedReceipt.paymentRef}
                  </div>
                )}
              </div>
            </div>

            {!confirmedReceipt.paymentVerified && (
              <p className="text-xs text-amber-200 leading-relaxed">
                No money was charged because live Razorpay/Stripe keys are not yet added in Settings → Secrets. Once the maker adds keys, checkout charges real payments automatically.
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-400/20 px-4 py-2.5 text-xs font-medium text-white hover:border-[#2DD4BF]/50 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print Ticket
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBook} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-name">
                Primary Guest Name *
              </label>
              <input
                id="bk-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full name as on ID"
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-in">
                  Check-in
                </label>
                <input
                  id="bk-in"
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-out">
                  Check-out
                </label>
                <input
                  id="bk-out"
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-rooms">
                  Rooms
                </label>
                <input
                  id="bk-rooms"
                  type="number"
                  min={1}
                  max={Math.min(20, Math.max(1, hotel.roomsAvailable))}
                  value={rooms}
                  onChange={(e) => setRooms(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-guests">
                  Guests
                </label>
                <input
                  id="bk-guests"
                  type="number"
                  min={1}
                  max={60}
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white tabular-nums focus:border-[#2DD4BF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="bk-notes">
                Special requests (optional)
              </label>
              <input
                id="bk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Late arrival, extra pillow..."
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>

            {/* Price Breakdown */}
            <div className="rounded-xl border border-slate-400/15 bg-[#07111F]/80 p-4 space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-slate-300">
                <span>
                  ₹{hotel.pricePerNightInr.toLocaleString('en-IN')} × {nights} night(s) × {rooms} room(s)
                </span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated GST (12%)</span>
                <span>₹{gst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-400/15 pt-2 text-sm font-bold text-white">
                <span>Total Payable</span>
                <span className="text-[#5EEAD4]">₹{totalInr.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* MANDATORY BOOKING CONFIRMATION WARNING */}
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 space-y-2.5">
              <div className="flex items-start gap-2 text-xs font-semibold text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Booking Confirmation Warning: Please book this hotel only if you are sure. Once payment is completed, your ticket is confirmed.
                </span>
              </div>
              <label className="flex items-start gap-2 text-xs text-amber-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmSure}
                  onChange={(e) => setConfirmSure(e.target.checked)}
                  className="mt-0.5 accent-amber-400"
                />
                <span>
                  I am sure I want to book {hotel.name} and understand my ticket will be confirmed after payment.
                </span>
              </label>
            </div>

            {!liveGatewayReady && (
              <p className="text-[11px] text-slate-400">
                Note: Add <span className="font-mono">RAZORPAY_KEY_ID</span> &{' '}
                <span className="font-mono">RAZORPAY_KEY_SECRET</span> (or{' '}
                <span className="font-mono">STRIPE_SECRET_KEY</span>) in Settings → Secrets to process live charges. Otherwise this creates a reservation request with no charge.
              </p>
            )}

            {error && (
              <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || nights < 1 || !confirmSure}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-3 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-50 cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {liveGatewayReady
                ? `Pay ₹${totalInr.toLocaleString('en-IN')} & Confirm Ticket`
                : 'Confirm Reservation Request (No Charge)'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
