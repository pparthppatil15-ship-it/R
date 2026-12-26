import { useState } from 'react';
import {
  Bot,
  Check,
  Download,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  FREE_DAILY_AI_LIMIT,
  FREE_SAVED_PLACES_LIMIT,
  FREE_SAVED_TRIPS_LIMIT,
  PRO_PRICE_INR,
} from '../utils/storage';
import { startRealPayment } from '../utils/payments';
import type { PaymentConfig, PlanTier } from '../types/travel';

interface ProMembershipViewProps {
  tier: PlanTier;
  aiUsedToday: number;
  savedCount: number;
  tripsCount: number;
  offlineCount: number;
  paymentConfig: PaymentConfig;
  customerName?: string;
  customerEmail?: string;
  onActivatePro: () => void;
  onSwitchToFree: () => void;
}

const PAID_FEATURES = [
  {
    icon: Sparkles,
    title: 'Zero Ads Across Every Page',
    description:
      'Remove all sponsored placements across Home, Explore, India, World, Categories, and city guides for distraction-free planning.',
  },
  {
    icon: Bot,
    title: 'Unlimited AI Travel Questions',
    description: `Ask as many questions as you want every single day about any city, route, landmark, or safety advisory. Free accounts include ${FREE_DAILY_AI_LIMIT} questions/day.`,
  },
  {
    icon: FileText,
    title: 'Paid Feature 1: Printable Trip Dossiers & Export',
    description: `Export any generated itinerary as a clean downloadable Markdown/text travel pack or print-ready PDF dossier, plus save unlimited trips (Free: ${FREE_SAVED_TRIPS_LIMIT} trips).`,
  },
  {
    icon: ShieldCheck,
    title: 'Paid Feature 2: Deep-Dive Safety & Emergency Sheets',
    description:
      'Unlock downloadable destination emergency reference sheets covering local emergency numbers, terrain hazards, weather warnings, and verification sources.',
  },
  {
    icon: WifiOff,
    title: 'Paid Feature 3: Offline Saved Guides & Unlimited Bookmarks',
    description: `Cache full 5-spot city guides (including live web-discovered cities) in your browser for offline reading during low-signal travel, plus unlimited bookmarks (Free: ${FREE_SAVED_PLACES_LIMIT} saved).`,
  },
];

const COMPARISON_ROWS: Array<[string, string, string]> = [
  ['Price', '₹0 / month', `₹${PRO_PRICE_INR} / month`],
  ['AI questions about places', `${FREE_DAILY_AI_LIMIT} questions / day`, 'Unlimited'],
  ['Ads & sponsored banners', 'Shown on browse pages', 'Completely ad-free'],
  ['Saved destinations', `Up to ${FREE_SAVED_PLACES_LIMIT} places`, 'Unlimited'],
  ['Saved trip itineraries', `Up to ${FREE_SAVED_TRIPS_LIMIT} trips`, 'Unlimited'],
  ['Trip dossier download & PDF print', 'Not included', 'Included'],
  ['Emergency contact reference download', 'Not included', 'Included'],
  ['Offline full city guide cache', 'Not included', 'Included'],
];

export function ProMembershipView({
  tier,
  aiUsedToday,
  savedCount,
  tripsCount,
  offlineCount,
  paymentConfig,
  customerName,
  customerEmail,
  onActivatePro,
  onSwitchToFree,
}: ProMembershipViewProps) {
  const isPro = tier === 'pro';
  const [paying, setPaying] = useState(false);
  const [payMessage, setPayMessage] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const liveReady = paymentConfig.razorpayConfigured || paymentConfig.stripeConfigured;

  const handlePayPro = async () => {
    setPayError(null);
    setPayMessage(null);
    if (!liveReady) {
      setPayError(
        'Real payment charging requires your Razorpay keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) or STRIPE_SECRET_KEY added in Settings → Secrets. No money has been charged.'
      );
      return;
    }
    setPaying(true);
    try {
      const res = await startRealPayment(
        {
          purpose: 'pro_subscription',
          label: `TRAVELVERSE Pro — ₹${PRO_PRICE_INR}/month`,
          customerName,
          customerEmail,
        },
        paymentConfig
      );
      if (res.redirected) return;
      if (!res.paid) {
        setPayError(res.error || 'Payment was not completed.');
        return;
      }
      onActivatePro();
      setPayMessage(`Payment verified (${res.paymentRef}). Welcome to TRAVELVERSE Pro!`);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <section className="rounded-3xl border border-[#2DD4BF]/30 bg-gradient-to-br from-[#0D1F35] via-[#0E283B] to-[#081523] p-8 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#5EEAD4]">
              TRAVELVERSE Membership
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              TRAVELVERSE Pro — ₹{PRO_PRICE_INR} / month
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Upgrade for ad-free exploration, unlimited daily AI travel questions, printable trip dossiers, downloadable emergency reference sheets, and offline saved guides.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-400/20 bg-[#07111F]/80 p-6 min-w-[260px] space-y-4">
            <div>
              <div className="text-xs text-slate-400">Current plan</div>
              <div className="mt-0.5 text-xl font-bold text-white">
                {isPro ? 'Pro Active' : 'Free Plan'}
              </div>
              <div className="mt-1 text-xs text-slate-300 tabular-nums">
                AI today: {isPro ? 'Unlimited' : `${aiUsedToday} / ${FREE_DAILY_AI_LIMIT} used`}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                Saved: {savedCount} · Trips: {tripsCount} · Offline: {offlineCount}
              </div>
            </div>

            {isPro ? (
              <button
                type="button"
                onClick={onSwitchToFree}
                className="w-full rounded-xl border border-slate-400/25 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
              >
                Switch back to Free
              </button>
            ) : (
              <button
                type="button"
                disabled={paying}
                onClick={handlePayPro}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] transition-colors hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
              >
                {paying && <Loader2 className="h-4 w-4 animate-spin" />}
                {liveReady
                  ? `Pay ₹${PRO_PRICE_INR}/mo (${paymentConfig.activeProvider === 'razorpay' ? 'Razorpay' : 'Stripe'})`
                  : `Pay ₹${PRO_PRICE_INR}/mo (Configure Keys)`}
              </button>
            )}
          </div>
        </div>

        {payError && (
          <p className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
            {payError}
          </p>
        )}
        {payMessage && (
          <p className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100">
            {payMessage}
          </p>
        )}

        <p className="mt-4 text-[11px] text-slate-400">
          {liveReady
            ? `Real payment gateway active (${paymentConfig.activeProvider}). Payments are verified server-side via cryptographic signature before activating Pro.`
            : 'Real payments are wired on the server for Razorpay (UPI/Cards/Netbanking) and Stripe Checkout. Add your live merchant keys in Settings → Secrets to accept real ₹100/month charges.'}
        </p>
      </section>

      {/* 5 Included Pro Benefits */}
      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-white">Everything Included in Pro</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PAID_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.title}
                className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#2DD4BF]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white">{feat.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{feat.description}</p>
              </article>
            );
          })}

          <article className="flex flex-col justify-between rounded-2xl border border-[#2DD4BF]/25 bg-[#14B8A6]/10 p-6">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#07111F]/60 text-[#5EEAD4]">
                <Download className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">Cancel Anytime</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">
                Simple flat monthly pricing of ₹{PRO_PRICE_INR} per month with all 195 countries, 112 categories, and traveler reviews remaining free forever.
              </p>
            </div>
            {!isPro && (
              <button
                type="button"
                disabled={paying}
                onClick={handlePayPro}
                className="mt-4 w-full rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
              >
                {liveReady ? `Pay ₹${PRO_PRICE_INR}/mo now` : 'Configure payment keys'}
              </button>
            )}
          </article>
        </div>
      </section>

      {/* Free vs Pro Comparison Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1B2E]">
        <div className="border-b border-slate-400/15 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">Free vs Pro Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-400/15 text-xs text-slate-400">
                <th className="px-6 py-3 font-medium">Feature</th>
                <th className="px-6 py-3 font-medium">Free</th>
                <th className="px-6 py-3 font-semibold text-[#5EEAD4]">Pro (₹{PRO_PRICE_INR}/mo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {COMPARISON_ROWS.map(([label, freeVal, proVal]) => (
                <tr key={label} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-3.5 text-slate-200">{label}</td>
                  <td className="px-6 py-3.5 text-slate-400 tabular-nums">
                    {freeVal === 'Not included' ? (
                      <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <X className="h-3.5 w-3.5" /> Not included
                      </span>
                    ) : (
                      freeVal
                    )}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-white tabular-nums">
                    {proVal === 'Included' ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <Check className="h-4 w-4" /> Included
                      </span>
                    ) : (
                      <span className="text-[#5EEAD4]">{proVal}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
