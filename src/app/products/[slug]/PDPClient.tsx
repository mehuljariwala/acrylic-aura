"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGallery from "@/components/ProductGallery";
import QuantitySelector from "@/components/QuantitySelector";
import ProductAccordion, { AccordionSection } from "@/components/ProductAccordion";
import ReviewSection, { Review } from "@/components/ReviewSection";
import type { Product } from "@/data/products";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";

interface PDPClientProps {
  product: Product;
  relatedProducts: Product[];
  reviews: Review[];
  averageRating: number;
}

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} width={size} height={size} viewBox="0 0 20 20" fill={star <= Math.floor(rating) ? "#F59E0B" : "#E5E7EB"}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function TrustBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div className="w-9 h-9 rounded-full bg-cream flex items-center justify-center text-charcoal">
        {icon}
      </div>
      <span className="text-[11px] text-charcoal-light leading-tight max-w-[72px]">{label}</span>
    </div>
  );
}

function RelatedProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug ?? product.id}`}
      className="group shrink-0 w-[160px] md:w-[185px] snap-start"
    >
      <div className="relative overflow-hidden rounded-xl bg-gray-50 aspect-square mb-2.5">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {product.discount && (
          <span className="absolute top-2 right-2 bg-charcoal text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
            {product.discount}
          </span>
        )}
      </div>
      <h3 className="text-[12px] text-charcoal leading-snug line-clamp-2 group-hover:text-charcoal-light transition-colors mb-1">
        {product.name}
      </h3>
      <div className="flex items-center gap-1.5">
        <span className="text-[13px] font-semibold text-charcoal">
          ₹{product.price.toLocaleString("en-IN")}
        </span>
        {product.originalPrice && (
          <span className="text-[11px] text-gray-400 line-through">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
        )}
      </div>
      {product.unit && (
        <p className="text-[10px] text-gray-400 mt-0.5">{product.unit}</p>
      )}
    </Link>
  );
}

function RecentlyViewedSection({ currentProductId }: { currentProductId: number }) {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    const loadRecent = async () => {
      try {
        const stored = localStorage.getItem("aa_recently_viewed");
        if (!stored) return;
        const ids: number[] = JSON.parse(stored);
        const filtered = ids.filter((id) => id !== currentProductId).slice(0, 6);
        if (filtered.length === 0) return;
        const { allProducts } = await import("@/data/products");
        const products = filtered
          .map((id) => allProducts.find((p: Product) => p.id === id))
          .filter((p): p is Product => Boolean(p));
        setRecentProducts(products);
      } catch {}
    };
    loadRecent();
  }, [currentProductId]);

  if (recentProducts.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="text-xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-display)" }}>
        Recently Viewed
      </h2>
      <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 scroll-snap-x">
        {recentProducts.map((p) => (
          <RelatedProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export default function PDPClient({ product, relatedProducts, reviews, averageRating }: PDPClientProps) {
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0]?.name ?? "");
  const [hoveredColor, setHoveredColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const reviewsRef = useRef<HTMLDivElement>(null);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isWishlisted = isInWishlist(product.id);

  const inStock = product.inStock !== false;
  const galleryImages = product.images?.length ? product.images : [product.image];
  const displayColor = hoveredColor || selectedColor;

  useEffect(() => {
    try {
      const stored = localStorage.getItem("aa_recently_viewed");
      const ids: number[] = stored ? JSON.parse(stored) : [];
      const updated = [product.id, ...ids.filter((id) => id !== product.id)].slice(0, 7);
      localStorage.setItem("aa_recently_viewed", JSON.stringify(updated));
    } catch {}
  }, [product.id]);

  const handleAddToCart = useCallback(async () => {
    if (!inStock) return;
    setIsAddingToCart(true);
    await new Promise<void>((res) => setTimeout(res, 600));
    try {
      addToCart(product, quantity, selectedColor);
    } catch {}
    setIsAddingToCart(false);
  }, [addToCart, inStock, product.id, quantity, selectedColor]);

  const handleToggleWishlist = useCallback(() => {
    toggleWishlist(product.id);
  }, [toggleWishlist, product.id]);

  const scrollToReviews = useCallback(() => {
    reviewsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const accordionSections: AccordionSection[] = [
    {
      id: "description",
      title: "Description",
      defaultOpen: true,
      content: (
        <div className="space-y-3">
          <p>{product.description ?? `${product.name} is a premium quality fabric crafted with exceptional attention to detail. Perfect for creating elegant ethnic wear and contemporary outfits.`}</p>
          {product.width && (
            <p><span className="font-medium text-charcoal">Width:</span> {product.width}</p>
          )}
        </div>
      ),
    },
    {
      id: "material-care",
      title: "Material & Care",
      defaultOpen: false,
      content: (
        <div className="space-y-2">
          {product.material && (
            <p><span className="font-medium text-charcoal">Material:</span> {product.material}</p>
          )}
          <p>{product.care ?? "Dry clean recommended. Hand wash in cold water with mild detergent. Do not bleach. Iron on low heat. Store in a cool, dry place away from direct sunlight."}</p>
        </div>
      ),
    },
    {
      id: "shipping",
      title: "Shipping & Returns",
      defaultOpen: false,
      content: (
        <div className="space-y-2">
          <p>Free shipping on orders above ₹999. Standard delivery in <strong className="text-charcoal">3-5 business days</strong>. Express delivery available.</p>
          <p>Easy 7-day returns. Product must be unused and in original packaging. Initiate returns via your account dashboard or contact our support team.</p>
        </div>
      ),
    },
  ];

  return (
    <>
      <Header />

      <main className="min-h-screen bg-white">
        {/* Breadcrumb */}
        <nav className="border-b border-gray-100 bg-[#FAFAF8]" aria-label="Breadcrumb">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-2 text-xs text-[#666] flex-wrap">
              <li>
                <Link href="/" className="hover:text-[#404040] transition-colors">Home</Link>
              </li>
              <li aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-40">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </li>
              {product.category && (
                <>
                  <li>
                    <Link
                      href={`/collections/${product.category.toLowerCase().replace(/\s+/g, "-")}`}
                      className="hover:text-[#404040] transition-colors capitalize"
                    >
                      {product.category}
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-40">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </li>
                </>
              )}
              <li>
                <span className="text-[#404040] font-medium line-clamp-1">{product.name}</span>
              </li>
            </ol>
          </div>
        </nav>

        {/* Product grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="grid md:grid-cols-[55fr_45fr] gap-8 lg:gap-14 items-start">

            {/* Gallery col */}
            <div className="md:sticky md:top-6">
              <ProductGallery images={galleryImages} productName={product.name} />
            </div>

            {/* Info col */}
            <div className="space-y-6 pb-24 md:pb-0">

              {/* Name + badge */}
              <div>
                {product.badge && (
                  <span className="inline-block bg-green-600 text-white text-[11px] font-semibold px-2.5 py-1 rounded mb-3 uppercase tracking-wider">
                    {product.badge}
                  </span>
                )}
                <h1
                  className="text-xl md:text-[1.6rem] font-semibold text-[#404040] leading-snug"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {product.name}
                </h1>
              </div>

              {/* Rating */}
              {(product.rating || reviews.length > 0) && (
                <button
                  onClick={scrollToReviews}
                  className="flex items-center gap-2.5 group"
                  aria-label="Jump to customer reviews"
                >
                  <StarDisplay rating={product.rating ?? averageRating} size={15} />
                  <span className="text-sm text-[#666] group-hover:text-[#404040] transition-colors underline underline-offset-2 decoration-dotted">
                    {(product.rating ?? averageRating).toFixed(1)} ({product.reviewCount ?? reviews.length} reviews)
                  </span>
                </button>
              )}

              {/* Price block */}
              <div className="flex items-baseline flex-wrap gap-3">
                <span className="text-2xl md:text-3xl font-bold text-[#404040]">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-gray-400 line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                {product.discount && (
                  <span className="text-sm font-semibold text-white bg-green-600 px-2.5 py-0.5 rounded-md">
                    {product.discount} OFF
                  </span>
                )}
                {product.unit && (
                  <span className="text-sm text-[#666]">{product.unit}</span>
                )}
              </div>

              {/* Short description */}
              {product.description && (
                <p className="text-sm text-[#666] leading-relaxed">
                  {product.description.length > 180
                    ? `${product.description.slice(0, 180)}...`
                    : product.description}
                </p>
              )}

              {/* Color selector */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#404040] uppercase tracking-wider mb-3">
                    Color:{" "}
                    <span className="font-normal normal-case text-[#666]">{displayColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Select color">
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        onMouseEnter={() => setHoveredColor(color.name)}
                        onMouseLeave={() => setHoveredColor("")}
                        className={`w-8 h-8 rounded-full transition-all duration-200 ${
                          selectedColor === color.name
                            ? "ring-2 ring-offset-2 ring-[#404040] scale-110"
                            : "ring-1 ring-gray-200 hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.hex }}
                        role="radio"
                        aria-checked={selectedColor === color.name}
                        aria-label={color.name}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div>
                <p className="text-xs font-semibold text-[#404040] uppercase tracking-wider mb-3">Quantity</p>
                <QuantitySelector
                  quantity={quantity}
                  onChange={setQuantity}
                  min={1}
                  max={10}
                  disabled={!inStock}
                />
              </div>

              {/* CTA buttons */}
              <div className="space-y-3">
                <div className="flex gap-3 items-stretch">
                  <button
                    onClick={handleAddToCart}
                    disabled={!inStock || isAddingToCart}
                    className="flex-1 h-12 flex items-center justify-center gap-2 bg-[#404040] text-white text-sm font-semibold uppercase tracking-widest rounded-xl transition-all hover:bg-[#555] disabled:opacity-60 disabled:cursor-not-allowed"
                    aria-label={inStock ? "Add to cart" : "Sold out"}
                  >
                    {isAddingToCart ? (
                      <>
                        <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 11-6.219-8.56" />
                        </svg>
                        Adding...
                      </>
                    ) : !inStock ? (
                      "SOLD OUT"
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                          <line x1="3" y1="6" x2="21" y2="6" />
                          <path d="M16 10a4 4 0 01-8 0" />
                        </svg>
                        Add to Cart
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleToggleWishlist}
                    className={`w-12 h-12 flex items-center justify-center rounded-xl border-2 transition-all ${
                      isWishlisted
                        ? "border-rose-400 text-rose-500 bg-rose-50"
                        : "border-gray-200 text-gray-400 hover:border-rose-300 hover:text-rose-400"
                    }`}
                    aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={isWishlisted}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                  </button>
                </div>

                {inStock && (
                  <button
                    className="w-full h-12 flex items-center justify-center text-sm font-semibold uppercase tracking-widest rounded-xl border-2 border-[#404040] text-[#404040] transition-all hover:bg-[#404040] hover:text-white"
                    aria-label="Buy now"
                  >
                    Buy Now
                  </button>
                )}
              </div>

              {/* Trust badges */}
              <div className="border-t border-b border-gray-100 py-5">
                <div className="grid grid-cols-4 gap-2">
                  <TrustBadge
                    label="Delivered in 3 Days"
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="1" y="3" width="15" height="13" rx="1" />
                        <path d="M16 8h4l3 5v3h-7V8z" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </svg>
                    }
                  />
                  <TrustBadge
                    label="100% Authentic"
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                    }
                  />
                  <TrustBadge
                    label="Easy Returns"
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M23 4v6h-6" />
                        <path d="M1 20v-6h6" />
                        <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                      </svg>
                    }
                  />
                  <TrustBadge
                    label="Secure Payment"
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0110 0v4" />
                      </svg>
                    }
                  />
                </div>
              </div>

              {/* Accordion */}
              <ProductAccordion sections={accordionSections} />
            </div>
          </div>

          {/* Reviews */}
          <div ref={reviewsRef} className="mt-16 md:mt-24 pt-8 border-t border-gray-100">
            <ReviewSection
              reviews={reviews}
              averageRating={product.rating ?? averageRating}
              totalCount={product.reviewCount ?? reviews.length}
            />
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <h2
                className="text-xl font-semibold text-[#404040] mb-6"
                style={{ fontFamily: "var(--font-display)" }}
              >
                You May Also Like
              </h2>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 scroll-snap-x">
                {relatedProducts.slice(0, 8).map((p) => (
                  <RelatedProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Recently Viewed */}
          <RecentlyViewedSection currentProductId={product.id} />
        </div>

        {/* Mobile sticky CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 p-3 flex gap-3 md:hidden shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
          <button
            onClick={handleToggleWishlist}
            className={`w-11 h-11 flex items-center justify-center rounded-xl border-2 transition-all ${
              isWishlisted
                ? "border-rose-400 text-rose-500 bg-rose-50"
                : "border-gray-200 text-gray-400"
            }`}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
          </button>

          <button
            onClick={handleAddToCart}
            disabled={!inStock || isAddingToCart}
            className="flex-1 h-11 flex items-center justify-center gap-2 bg-[#404040] text-white text-sm font-semibold uppercase tracking-widest rounded-xl transition-all hover:bg-[#555] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isAddingToCart ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12a9 9 0 11-6.219-8.56" />
                </svg>
                Adding...
              </>
            ) : !inStock ? (
              "SOLD OUT"
            ) : (
              "Add to Cart"
            )}
          </button>
        </div>
      </main>

      <Footer />
    </>
  );
}
