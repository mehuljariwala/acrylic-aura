"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Review {
  id: number;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  product: string;
}

const reviews: Review[] = [
  { id: 1, author: "Priya Sharma", rating: 5, title: "Absolutely gorgeous earrings!", body: "I ordered the Rose Gold Statement Hoops and they were beyond my expectations. So lightweight I forgot I was wearing them, and got compliments all day at the wedding!", date: "Jan 14, 2026", verified: true, product: "Rose Gold Statement Hoops" },
  { id: 2, author: "Meera Iyer", rating: 5, title: "Best quality acrylic I've ever seen", body: "The finish is immaculate. These look so premium you would never guess they are acrylic. Already ordered three more pairs. Highly recommended!", date: "Jan 8, 2026", verified: true, product: "Blush Floral Drop Earrings" },
  { id: 3, author: "Asha Patel", rating: 4, title: "Beautiful pieces, fast delivery", body: "The Pastel Terracotta Studs arrived in just 2 days. The colors are exactly as shown and they are so comfortable to wear all day. Slight size variation from photo but still very pretty.", date: "Dec 28, 2025", verified: true, product: "Pastel Terracotta Studs" },
  { id: 4, author: "Sunita Reddy", rating: 5, title: "Stunning bridal set", body: "Ordered the Bridal Blush Earring Set for my wedding. Each piece is delicate and elegant. They paired perfectly with my lehenga and my photographer loved the look!", date: "Dec 22, 2025", verified: true, product: "Bridal Blush Earring Set" },
  { id: 5, author: "Lakshmi Nair", rating: 5, title: "Packaging is excellent", body: "Every order comes in a beautiful velvet pouch with tissue paper. The Emerald Drop Earrings arrived in perfect condition. This is the kind of quality you expect from a luxury brand!", date: "Dec 18, 2025", verified: true, product: "Emerald Green Drop Earrings" },
  { id: 6, author: "Deepika Singh", rating: 4, title: "Great hoops, super lightweight", body: "The Nude Tortoise Hoops are vibrant and haven't faded after months of wear. Perfect for daily office wear. Delivery was on time as promised.", date: "Dec 10, 2025", verified: false, product: "Nude Tortoise Hoops" },
  { id: 7, author: "Kavitha Menon", rating: 5, title: "My whole office wants these!", body: "The Coral Blossom Dangles are simply stunning. Everyone in my office has asked where I got them. Ordered five pairs as gifts. You will not regret buying from Acrylic Aura!", date: "Dec 5, 2025", verified: true, product: "Coral Blossom Dangles" },
  { id: 8, author: "Rekha Bansal", rating: 3, title: "Decent but clasp could be better", body: "The Pink Geometric Studs look gorgeous but the clasp backing is a bit loose. The acrylic quality itself is excellent. Customer service was responsive and sent replacements.", date: "Nov 29, 2025", verified: true, product: "Pink Geometric Studs" },
  { id: 9, author: "Ananya Gupta", rating: 5, title: "Personalized pair — perfect gift!", body: "Got a custom pair made with my initials for my best friend's birthday. The craftsmanship is beautiful, the colors are vibrant, and delivery was fast. She was in tears — the good kind!", date: "Nov 24, 2025", verified: true, product: "Personalized Initial Earrings" },
  { id: 10, author: "Nandita Roy", rating: 5, title: "Love every order from Acrylic Aura", body: "I have been shopping here for over a year now. Each pair is quality checked and arrives safely. The Lavender Floral Hoops are perfect for summer outfits. Keep it up!", date: "Nov 18, 2025", verified: true, product: "Lavender Floral Hoops" },
  { id: 11, author: "Rohini Kamath", rating: 4, title: "Great statement piece", body: "The Indigo Leaf Statement Earrings are stunning and bold. Heads turn when I wear them. The acrylic is thick and feels durable. Just wish they came in more color options!", date: "Nov 12, 2025", verified: true, product: "Indigo Leaf Statement Earrings" },
  { id: 12, author: "Pooja Chatterjee", rating: 5, title: "Authentic handcrafted quality", body: "As a jewelry lover I appreciate real craftsmanship. These earrings are handmade with care — no sharp edges, even paint, perfect clasps. The Garden Floral set is a beautiful story in every detail.", date: "Nov 5, 2025", verified: true, product: "Garden Floral Earring Set" },
  { id: 13, author: "Vinita Mishra", rating: 5, title: "Exceeded all expectations", body: "Was skeptical ordering jewelry online but Acrylic Aura proved me wrong. The Sage Green Leaf Drops are lush, the color is crisp, and 3-day delivery as promised!", date: "Oct 30, 2025", verified: true, product: "Sage Green Leaf Drop Earrings" },
  { id: 14, author: "Sarala Krishnaswamy", rating: 4, title: "Gorgeous everyday hoops", body: "The Peach Gradient Hoops are lightweight and gorgeous. They go with everything in my wardrobe. One star less only because I wish the size were slightly bigger.", date: "Oct 22, 2025", verified: false, product: "Peach Gradient Hoops" },
  { id: 15, author: "Bhavna Thakkar", rating: 5, title: "My go-to jewelry store", body: "I have now placed 12 orders from Acrylic Aura. Quality is consistently high. The Midnight Blue Geometric Statement Earrings for my party outfit looked stunning!", date: "Oct 15, 2025", verified: true, product: "Midnight Blue Geometric Statement Earrings" },
  { id: 16, author: "Usha Venkataraman", rating: 5, title: "Perfect gifts for every occasion", body: "I have gifted these earrings to five friends now. Everyone loves them and the packaging looks so premium. My sister wore the Rose Gold Drops to her engagement and got so many compliments!", date: "Oct 8, 2025", verified: true, product: "Rose Gold Drop Earrings" },
];

const TOTAL_REVIEWS = 25843;
const AVERAGE_RATING = 4.7;
const RATING_DIST = [
  { stars: 5, count: 19200 },
  { stars: 4, count: 4300 },
  { stars: 3, count: 1500 },
  { stars: 2, count: 600 },
  { stars: 1, count: 243 },
];

function StarRow({ filled }: { filled: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill={star <= filled ? "#F59E0B" : "#E5E7EB"}
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const [filter, setFilter] = useState<number | null>(null);

  const filtered = filter ? reviews.filter((r) => r.rating === filter) : reviews;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page header */}
        <section className="border-b border-gray-100 py-10 px-4 bg-[#FDF5F3]">
          <div className="max-w-7xl mx-auto text-center">
            <h1
              className="text-3xl lg:text-4xl font-light text-charcoal mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Customer Reviews
            </h1>
            <p className="text-gray-500 text-sm">
              Real reviews from real customers. Over 25,000 verified purchases.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 py-10 lg:py-14">
          {/* Stats section */}
          <div className="flex flex-col lg:flex-row gap-10 mb-12 p-8 border border-gray-100 rounded-2xl bg-white shadow-sm">
            {/* Average rating */}
            <div className="flex flex-col items-center lg:items-start justify-center lg:w-52 shrink-0 text-center lg:text-left">
              <div
                className="text-6xl font-light text-charcoal leading-none mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {AVERAGE_RATING}
              </div>
              <StarRow filled={Math.round(AVERAGE_RATING)} />
              <p className="text-sm text-gray-400 mt-2">
                {TOTAL_REVIEWS.toLocaleString("en-IN")} reviews
              </p>
            </div>

            {/* Distribution bars */}
            <div className="flex-1 space-y-3">
              {RATING_DIST.map(({ stars, count }) => {
                const pct = (count / TOTAL_REVIEWS) * 100;
                return (
                  <button
                    key={stars}
                    onClick={() => setFilter(filter === stars ? null : stars)}
                    className={`w-full flex items-center gap-3 group text-left ${
                      filter === stars ? "opacity-100" : "opacity-80 hover:opacity-100"
                    } transition-opacity`}
                  >
                    <span className="text-xs text-gray-500 w-8 shrink-0 text-right">{stars}★</span>
                    <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          filter === stars ? "bg-[#B76E79]" : "bg-amber-400 group-hover:bg-[#B76E79]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 w-12 shrink-0">
                      {count.toLocaleString("en-IN")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-2 mb-8 flex-wrap">
            <span className="text-xs text-gray-400 mr-1">Filter by:</span>
            <button
              onClick={() => setFilter(null)}
              className={`px-4 py-1.5 rounded-full text-xs border transition-colors ${
                filter === null
                  ? "bg-[#404040] text-white border-[#404040]"
                  : "border-gray-200 text-gray-600 hover:border-[#404040]"
              }`}
            >
              All
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(filter === s ? null : s)}
                className={`px-4 py-1.5 rounded-full text-xs border transition-colors ${
                  filter === s
                    ? "bg-[#404040] text-white border-[#404040]"
                    : "border-gray-200 text-gray-600 hover:border-[#404040]"
                }`}
              >
                {s} Stars
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p>No reviews for this rating yet.</p>
            </div>
          )}

          {/* Review grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((review) => (
              <article
                key={review.id}
                className="border border-gray-100 rounded-xl p-6 hover:border-gray-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StarRow filled={review.rating} />
                      {review.verified && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Verified
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-charcoal leading-snug">{review.title}</h3>
                  </div>
                  <span className="text-[11px] text-gray-300 shrink-0">{review.date}</span>
                </div>

                <p className="text-sm text-gray-500 leading-relaxed mb-4">{review.body}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#FDF5F3] flex items-center justify-center text-[#B76E79] text-xs font-semibold">
                      {review.author.charAt(0)}
                    </div>
                    <span className="text-xs font-medium text-charcoal">{review.author}</span>
                  </div>
                  <span className="text-[11px] text-gray-300 truncate max-w-[160px]">{review.product}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
