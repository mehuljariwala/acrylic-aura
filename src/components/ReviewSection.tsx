"use client";

import { useState, useMemo } from "react";

export interface Review {
  id: number;
  productId: number;
  authorName: string;
  date: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
}

interface ReviewSectionProps {
  reviews: Review[];
  averageRating: number;
  totalCount: number;
}

type SortOption = "recent" | "highest" | "lowest";

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.floor(rating);
        const half = !filled && star - 0.5 <= rating;
        return (
          <svg
            key={star}
            width={size}
            height={size}
            viewBox="0 0 20 20"
            fill={filled || half ? "#F59E0B" : "#E5E7EB"}
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
    </div>
  );
}

function RatingBreakdown({ reviews }: { reviews: Review[] }) {
  const breakdown = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      const idx = Math.min(Math.max(Math.round(r.rating) - 1, 0), 4);
      counts[idx]++;
    });
    return counts.reverse();
  }, [reviews]);

  return (
    <div className="space-y-2">
      {[5, 4, 3, 2, 1].map((star, i) => {
        const count = breakdown[i];
        const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
        return (
          <div key={star} className="flex items-center gap-3">
            <span className="text-xs text-charcoal-light w-4 shrink-0">{star}</span>
            <svg width="11" height="11" viewBox="0 0 20 20" fill="#F59E0B" className="shrink-0">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-charcoal-light w-5 text-right shrink-0">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const formattedDate = new Date(review.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <article className="border border-gray-100 rounded-xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <StarDisplay rating={review.rating} size={13} />
          </div>
          {review.title && (
            <h4 className="text-sm font-semibold text-charcoal">{review.title}</h4>
          )}
        </div>
        {review.verified && (
          <span className="shrink-0 flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
            <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Verified
          </span>
        )}
      </div>

      <p className="text-sm text-charcoal-light leading-relaxed">{review.body}</p>

      <div className="flex items-center gap-2 pt-1">
        <div className="w-7 h-7 rounded-full bg-charcoal text-white flex items-center justify-center text-xs font-semibold">
          {review.authorName.charAt(0).toUpperCase()}
        </div>
        <span className="text-xs font-medium text-charcoal">{review.authorName}</span>
        <span className="text-gray-300 text-xs">·</span>
        <time dateTime={review.date} className="text-xs text-gray-400">{formattedDate}</time>
      </div>
    </article>
  );
}

export default function ReviewSection({ reviews, averageRating, totalCount }: ReviewSectionProps) {
  const [sort, setSort] = useState<SortOption>("recent");

  const sortedReviews = useMemo(() => {
    const arr = [...reviews];
    if (sort === "highest") return arr.sort((a, b) => b.rating - a.rating);
    if (sort === "lowest") return arr.sort((a, b) => a.rating - b.rating);
    return arr.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [reviews, sort]);

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "recent", label: "Most Recent" },
    { value: "highest", label: "Highest Rated" },
    { value: "lowest", label: "Lowest Rated" },
  ];

  return (
    <section id="reviews" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-semibold text-charcoal" style={{ fontFamily: "var(--font-display)" }}>
          Customer Reviews
        </h2>
        <button className="text-sm font-medium text-charcoal border border-charcoal px-4 py-2 rounded-lg hover:bg-charcoal hover:text-white transition-colors">
          Write a Review
        </button>
      </div>

      {totalCount > 0 ? (
        <div className="grid md:grid-cols-[200px_1fr] gap-10 mb-10">
          <div className="space-y-4">
            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold text-charcoal" style={{ fontFamily: "var(--font-display)" }}>
                {averageRating.toFixed(1)}
              </span>
              <div className="pb-1 space-y-1">
                <StarDisplay rating={averageRating} size={16} />
                <p className="text-xs text-charcoal-light">{totalCount} reviews</p>
              </div>
            </div>
            <RatingBreakdown reviews={reviews} />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs text-charcoal-light font-medium uppercase tracking-wide">Sort by:</span>
              <div className="flex gap-2 flex-wrap">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSort(opt.value)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      sort === opt.value
                        ? "bg-charcoal text-white border-charcoal"
                        : "border-gray-200 text-charcoal-light hover:border-charcoal hover:text-charcoal"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {sortedReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 border border-gray-100 rounded-xl">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5">
              <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-sm text-charcoal-light">No reviews yet. Be the first to review!</p>
        </div>
      )}
    </section>
  );
}
