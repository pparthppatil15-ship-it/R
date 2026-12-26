import { ArrowRight } from 'lucide-react';
import { PRO_PRICE_INR } from '../utils/storage';

interface SponsoredBannerProps {
  onUpgradeClick: () => void;
}

/**
 * Quiet sponsored ad placement displayed strictly in Free mode.
 * Completely removed for TRAVELVERSE Pro (₹100/mo) subscribers.
 */
export function SponsoredBanner({ onUpgradeClick }: SponsoredBannerProps) {
  return (
    <div className="w-full">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-400/15 bg-[#0A1626] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-slate-300">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mr-2">
            Sponsored
          </span>
          Upgrade to <strong className="text-white">TRAVELVERSE Pro</strong> for{' '}
          <span className="text-[#5EEAD4] font-medium tabular-nums">₹{PRO_PRICE_INR}/month</span> — remove all ads, unlock unlimited daily AI travel questions, offline guides, emergency briefs, and PDF trip exports.
        </div>
        <button
          type="button"
          onClick={onUpgradeClick}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          Upgrade to Pro
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
