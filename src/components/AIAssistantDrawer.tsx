import { useEffect, useRef, useState } from 'react';
import { Bot, ExternalLink, Loader2, Lock, Send, Trash2, X } from 'lucide-react';
import { FREE_DAILY_AI_LIMIT, PRO_PRICE_INR } from '../utils/storage';
import type { PlanTier } from '../types/travel';
import { SafeMarkdown } from './SafeMarkdown';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: Array<{ url: string; title?: string }>;
  grounded?: boolean;
  error?: boolean;
}

interface AIAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  contextLabel?: string;
  tier: PlanTier;
  aiUsedToday: number;
  onConsumeAiQuestion: () => void;
  onUpgradeClick: () => void;
}

const SUGGESTIONS = [
  'Suggest 5 best places to visit in Bhopal',
  'Plan a 4-day Kyoto itinerary with nature and history',
  'Compare Ladakh vs Zermatt for mountain travel',
  'Safety tips for monsoon travel in Meghalaya',
];

export function AIAssistantDrawer({
  open,
  onClose,
  contextLabel,
  tier,
  aiUsedToday,
  onConsumeAiQuestion,
  onUpgradeClick,
}: AIAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        'Ask about **any city, country, natural landmark, or historical site** across all 195 countries. I can suggest five top attractions, draft day-wise itineraries, compare destinations, explain local culture, and surface web-grounded safety guidance.\n\n*Always verify live weather, ticket prices, transport schedules, and official advisories before departure.*',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const isPro = tier === 'pro';
  const remaining = Math.max(0, FREE_DAILY_AI_LIMIT - aiUsedToday);
  const limitReached = !isPro && remaining <= 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    if (limitReached) {
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...messages.slice(-8), userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    onConsumeAiQuestion();

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: contextLabel || 'TRAVELVERSE global explorer',
          history: nextHistory,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.text) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: data?.error || 'Could not generate a response right now. Please try again.',
            error: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.text,
          sources: Array.isArray(data.sources) ? data.sources : [],
          grounded: Boolean(data.grounded),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error while reaching the travel assistant. Please try again.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="AI Travel Assistant"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-400/20 bg-[#0A1626] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-400/15 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#2DD4BF]">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-white">AI Travel Assistant</h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {isPro
                  ? 'Pro active · Unlimited daily questions'
                  : `${remaining} of ${FREE_DAILY_AI_LIMIT} free questions left today`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'reset',
                    role: 'assistant',
                    text: 'Conversation cleared. Ask about any destination, itinerary, culture, or travel precaution.',
                  },
                ])
              }
              title="Clear conversation"
              aria-label="Clear conversation"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Travel Assistant"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 ${
                  m.role === 'user'
                    ? 'bg-[#14B8A6] text-[#07111F] text-sm font-medium'
                    : m.error
                    ? 'border border-rose-400/30 bg-rose-500/10 text-rose-200 text-sm'
                    : 'border border-slate-400/15 bg-[#0F2036] text-slate-100'
                }`}
              >
                {m.role === 'user' ? (
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                ) : (
                  <>
                    <SafeMarkdown text={m.text} />
                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-3 border-t border-slate-400/15 pt-2.5">
                        <div className="mb-1.5 text-[11px] font-medium text-[#5EEAD4]">
                          Web-grounded sources
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                          {m.sources.slice(0, 5).map((s) => (
                            <a
                              key={s.url}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-[#5EEAD4] underline decoration-slate-600"
                            >
                              <span className="max-w-[160px] truncate">{s.title || s.url}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    {!m.error && m.id !== 'welcome' && m.id !== 'reset' && (
                      <div className="mt-2 text-[11px] text-slate-400">
                        {m.grounded
                          ? 'Includes web-grounded info · Confirm live conditions officially.'
                          : 'General suggestion · Verify details with official local sources.'}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#2DD4BF]" />
              Searching web sources & preparing guidance...
            </div>
          )}

          {limitReached && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <Lock className="h-4 w-4" />
                Daily free limit reached ({FREE_DAILY_AI_LIMIT} / {FREE_DAILY_AI_LIMIT})
              </div>
              <p className="text-xs leading-relaxed text-slate-200">
                You have used all {FREE_DAILY_AI_LIMIT} free AI travel questions for today. Upgrade to{' '}
                <strong>TRAVELVERSE Pro (₹{PRO_PRICE_INR}/month)</strong> for unlimited daily questions, zero ads, offline guides, and PDF trip dossiers.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgradeClick();
                }}
                className="w-full rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
              >
                Upgrade to Pro — ₹{PRO_PRICE_INR}/mo
              </button>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-400/15 p-4 space-y-3">
          {!limitReached && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-lg border border-slate-400/20 bg-[#0F2036] px-2.5 py-1.5 text-left text-xs text-slate-300 transition-colors hover:border-[#2DD4BF]/50 hover:text-white cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-400/20 bg-[#07111F] p-1.5 pl-3 focus-within:border-[#2DD4BF]/70"
          >
            <input
              type="text"
              value={input}
              disabled={limitReached}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                limitReached
                  ? 'Daily free limit reached — upgrade to Pro'
                  : 'Ask about any city, nature spot, or trip plan...'
              }
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim() || limitReached}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14B8A6] text-[#07111F] transition-colors hover:bg-[#2DD4BF] disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
