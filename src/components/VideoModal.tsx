import { ExternalLink, PlayCircle, Video, X } from 'lucide-react';

interface VideoModalProps {
  open: boolean;
  placeName: string;
  subtitle?: string;
  onClose: () => void;
}

export function VideoModal({ open, placeName, subtitle, onClose }: VideoModalProps) {
  if (!open) return null;

  const queries = [
    {
      label: `${placeName} travel guide`,
      desc: 'Overview, highlights, and trip orientation on YouTube',
    },
    {
      label: `${placeName} 4K walking tour`,
      desc: 'Streetscapes, landmarks, and local atmosphere',
    },
    {
      label: `${placeName} nature and viewpoints`,
      desc: 'Scenic spots, parks, lakes, and sunrise views',
    },
    {
      label: `${placeName} local food and culture`,
      desc: 'Regional dishes, markets, and heritage traditions',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-400/20 bg-[#0D1B2E] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#2DD4BF]">
              <Video className="h-5 w-5" />
            </span>
            <div>
              <h3 id="video-modal-title" className="text-lg font-semibold text-white">
                {placeName}
              </h3>
              <p className="text-xs text-slate-400">
                {subtitle || 'Explore relevant travel videos on YouTube'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Select a video search below to open curated YouTube travel results in a new tab. No video is embedded directly when live availability cannot be verified.
        </p>

        <div className="mt-4 space-y-2.5">
          {queries.map((q) => {
            const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q.label)}`;
            return (
              <a
                key={q.label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#07111F]/60 px-4 py-3 transition-colors hover:border-[#2DD4BF]/45 hover:bg-[#11223A]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayCircle className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-white">{q.label}</div>
                    <div className="truncate text-xs text-slate-400">{q.desc}</div>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
