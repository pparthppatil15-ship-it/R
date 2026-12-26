import { useState } from 'react';
import { MessageSquarePlus, Star, Trash2 } from 'lucide-react';
import type { UserReview } from '../types/travel';

interface ReviewsSectionProps {
  destinationId: string;
  destinationName: string;
  reviews: UserReview[];
  onAddReview: (review: Omit<UserReview, 'id' | 'createdAt'>) => void;
  onDeleteReview: (reviewId: string) => void;
}

const SEASONS = ['Spring', 'Summer', 'Monsoon', 'Autumn', 'Winter'];

export function ReviewsSection({
  destinationId,
  destinationName,
  reviews,
  onAddReview,
  onDeleteReview,
}: ReviewsSectionProps) {
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [visitSeason, setVisitSeason] = useState('Winter');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [tips, setTips] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const placeReviews = reviews.filter((r) => r.destinationId === destinationId);
  const avgRating = placeReviews.length
    ? placeReviews.reduce((acc, r) => acc + r.rating, 0) / placeReviews.length
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      setFormError('Please enter your name and share a brief note about your experience.');
      return;
    }
    setFormError(null);
    onAddReview({
      destinationId,
      destinationName,
      authorName: authorName.trim(),
      rating,
      visitSeason,
      title: title.trim() || `Visited ${destinationName}`,
      comment: comment.trim(),
      tips: tips.trim() || undefined,
    });
    setTitle('');
    setComment('');
    setTips('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section aria-labelledby="reviews-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="reviews-heading" className="text-xl font-semibold text-white">
            Traveler Reviews & Experiences
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Share your firsthand impressions and practical tips for {destinationName}. Reviews submitted here are stored locally in your browser.
          </p>
        </div>
        {avgRating !== null && (
          <div className="flex items-center gap-2 text-sm text-slate-200 tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-white">{avgRating.toFixed(1)}</span>
            <span className="text-slate-400">
              · {placeReviews.length} {placeReviews.length === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Submit review form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <MessageSquarePlus className="h-4 w-4 text-[#2DD4BF]" />
            Write a review
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="review-author">
                Your name
              </label>
              <input
                id="review-author"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Aarav"
                maxLength={60}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300" htmlFor="review-season">
                Season visited
              </label>
              <select
                id="review-season"
                value={visitSeason}
                onChange={(e) => setVisitSeason(e.target.value)}
                className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-[#2DD4BF] focus:outline-none"
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-slate-300">Rating</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} out of 5 stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`h-5 w-5 transition-colors ${
                      value <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs text-slate-400 tabular-nums">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="review-title">
              Headline (optional)
            </label>
            <input
              id="review-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Memorable sunset by the lake"
              maxLength={80}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="review-comment">
              Your experience
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What stood out? What would you tell another traveler?"
              maxLength={800}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="review-tips">
              Practical tip (optional)
            </label>
            <input
              id="review-tips"
              type="text"
              value={tips}
              onChange={(e) => setTips(e.target.value)}
              placeholder="Arrive early for parking and softer morning light"
              maxLength={200}
              className="w-full rounded-lg border border-slate-400/20 bg-[#07111F] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none"
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-300" role="alert">
              {formError}
            </p>
          )}
          {submitted && (
            <p className="text-xs text-emerald-300" role="status">
              Your experience has been added.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#07111F] transition-colors hover:bg-[#2DD4BF] cursor-pointer"
          >
            Share experience
          </button>
        </form>

        {/* Reviews list */}
        <div className="lg:col-span-7 space-y-3">
          {placeReviews.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-400/20 bg-[#0D1B2E]/50 p-8 text-center">
              <p className="text-sm font-medium text-slate-200">
                No traveler reviews yet for {destinationName}.
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Be the first to log your visit, favorite viewpoint, or practical advice. We never fabricate reviews or ratings.
              </p>
            </div>
          ) : (
            placeReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-slate-400/15 bg-[#0D1B2E] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-white">{review.title}</h4>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                      <span className="font-medium text-slate-200">{review.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{review.visitSeason}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{review.createdAt.slice(0, 10)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {review.rating}/5
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteReview(review.id)}
                      aria-label="Delete review"
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-200">{review.comment}</p>
                {review.tips && (
                  <p className="mt-3 border-t border-slate-400/10 pt-2.5 text-xs text-[#5EEAD4]">
                    Tip: {review.tips}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
