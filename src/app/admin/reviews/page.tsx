"use client";

import { useState } from "react";
import { Badge } from "@/components/admin/Badge";

type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1";

interface Review {
  id: string;
  product: string;
  productCategory: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  approved: boolean;
  helpful: number;
}

const MOCK_REVIEWS: Review[] = [
  {
    id: "r1",
    product: "Kanjivaram Silk Saree - Red",
    productCategory: "Sarees",
    author: "Priya Sharma",
    rating: 5,
    title: "Absolutely stunning saree!",
    body: "I bought this for my sister's wedding and it was perfect. The silk quality is exceptional and the red color is vibrant. The zari work is intricate and the saree drapes beautifully. Delivery was prompt and packaging was great. Will definitely order again!",
    date: "2026-02-25",
    verified: true,
    approved: true,
    helpful: 12,
  },
  {
    id: "r2",
    product: "Cotton Batik Fabric - Blue",
    productCategory: "Fabrics",
    author: "Meera Patel",
    rating: 4,
    title: "Good quality, slight color variation",
    body: "The fabric quality is good and the texture is soft. However, the blue color appeared slightly darker than the image shown online. Stitching was done neatly. Overall satisfied with the purchase.",
    date: "2026-02-22",
    verified: true,
    approved: true,
    helpful: 7,
  },
  {
    id: "r3",
    product: "Chanderi Silk Fabric - Gold",
    productCategory: "Fabrics",
    author: "Anonymous",
    rating: 2,
    title: "Not as described",
    body: "The fabric I received was different from what was shown. It felt more like polyester than silk. The color was also different. Very disappointed with this purchase. Would not recommend.",
    date: "2026-02-20",
    verified: false,
    approved: false,
    helpful: 0,
  },
  {
    id: "r4",
    product: "Banarasi Silk Saree - Purple",
    productCategory: "Sarees",
    author: "Ananya Reddy",
    rating: 5,
    title: "Worth every rupee!",
    body: "This Banarasi saree is absolutely breathtaking. The purple with golden zari creates a royal look. Wore it at a family function and received so many compliments. The packaging was also very elegant. 100% worth the price.",
    date: "2026-02-18",
    verified: true,
    approved: true,
    helpful: 23,
  },
  {
    id: "r5",
    product: "Kerala Kasavu Set",
    productCategory: "Sets",
    author: "Kavitha Nair",
    rating: 5,
    title: "Traditional perfection",
    body: "Perfect traditional Kerala kasavu set. Used it for Onam celebrations. The kasavu border is very fine and the cotton is comfortable to wear for long hours. Will order again for next year.",
    date: "2026-02-15",
    verified: true,
    approved: true,
    helpful: 9,
  },
  {
    id: "r6",
    product: "Designer Blouse Fabric",
    productCategory: "Blouses",
    author: "Sunita Gupta",
    rating: 3,
    title: "Average quality",
    body: "The fabric is okay but not great. Expected better quality for the price. The delivery was fast though. Maybe will try other options next time.",
    date: "2026-02-10",
    verified: true,
    approved: false,
    helpful: 2,
  },
];

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "w-3.5 h-3.5", md: "w-5 h-5", lg: "w-6 h-6" };
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`${sizes[size]} ${i < rating ? "text-amber-400" : "text-gray-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function RatingBar({ rating, count, total }: { rating: number; count: number; total: number }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-3">{rating}</span>
      <svg className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-400 w-4">{count}</span>
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [approvedFilter, setApprovedFilter] = useState<"all" | "approved" | "pending">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = reviews.filter((r) => {
    const matchRating = ratingFilter === "all" || r.rating === Number(ratingFilter);
    const matchApproved =
      approvedFilter === "all" ||
      (approvedFilter === "approved" ? r.approved : !r.approved);
    return matchRating && matchApproved;
  });

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((r) => ({
    rating: r,
    count: reviews.filter((x) => x.rating === r).length,
  }));

  const approveReview = (id: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved: true } : r)));
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <p className="text-sm text-gray-500 mt-0.5">Moderate customer reviews and ratings</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Overall Rating</p>
          <div className="flex items-end gap-3 mb-4">
            <span className="text-5xl font-black text-gray-900">{avgRating.toFixed(1)}</span>
            <div className="pb-1">
              <StarRating rating={Math.round(avgRating)} size="md" />
              <p className="text-xs text-gray-400 mt-1">{reviews.length} reviews</p>
            </div>
          </div>
          <div className="space-y-1.5">
            {ratingCounts.map(({ rating, count }) => (
              <RatingBar key={rating} rating={rating} count={count} total={reviews.length} />
            ))}
          </div>
        </div>

        <div className="col-span-2 grid grid-cols-3 gap-4 content-start">
          {[
            {
              label: "Approved",
              value: reviews.filter((r) => r.approved).length,
              color: "bg-green-50 text-green-600",
              icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
            },
            {
              label: "Pending",
              value: reviews.filter((r) => !r.approved).length,
              color: "bg-amber-50 text-amber-600",
              icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
            },
            {
              label: "Verified",
              value: reviews.filter((r) => r.verified).length,
              color: "bg-blue-50 text-blue-600",
              icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              ),
            },
          ].map(({ label, value, color, icon }) => (
            <div key={label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-gray-400 mr-1">Rating:</span>
            {(["all", "5", "4", "3", "2", "1"] as RatingFilter[]).map((r) => (
              <button
                key={r}
                onClick={() => setRatingFilter(r)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  ratingFilter === r
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {r === "all" ? "All" : (
                  <>
                    {r}
                    <svg className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 ml-4">
            <span className="text-xs font-medium text-gray-400 mr-1">Status:</span>
            {(["all", "approved", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setApprovedFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  approvedFilter === f
                    ? "bg-[#D4A0A7]/10 text-[#D4A0A7]"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {["Product", "Author", "Rating", "Title", "Date", "Verified", "Status", ""].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((review, idx) => {
              const isExpanded = expandedId === review.id;
              return (
                <>
                  <tr
                    key={review.id}
                    className={`border-b border-gray-50 cursor-pointer transition-colors ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                    } hover:bg-[#D4A0A7]/5`}
                    onClick={() => setExpandedId(isExpanded ? null : review.id)}
                  >
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900 max-w-[160px] truncate">{review.product}</p>
                      <p className="text-xs text-gray-400">{review.productCategory}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{review.author}</td>
                    <td className="px-4 py-3">
                      <StarRating rating={review.rating} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-[180px] truncate">{review.title}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3">
                      {review.verified ? (
                        <Badge variant="success">Verified</Badge>
                      ) : (
                        <Badge variant="neutral">Unverified</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {review.approved ? (
                        <Badge variant="success">Approved</Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {!review.approved && (
                          <button
                            onClick={() => approveReview(review.id)}
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Approve review"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={() => deleteReview(review.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete review"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <svg
                          className={`w-4 h-4 text-gray-300 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr key={`${review.id}-body`}>
                      <td colSpan={8} className="px-8 py-4 bg-gray-50/80 border-b border-gray-100">
                        <div className="max-w-2xl">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#D4A0A7] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {review.author[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{review.author}</p>
                              <StarRating rating={review.rating} />
                            </div>
                            <div className="ml-auto flex items-center gap-2 text-xs text-gray-400">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                              </svg>
                              {review.helpful} found helpful
                            </div>
                          </div>
                          <h4 className="font-bold text-gray-900 mb-1">{review.title}</h4>
                          <p className="text-sm text-gray-600 leading-relaxed">{review.body}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            <p className="font-medium">No reviews found</p>
            <p className="text-sm">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
