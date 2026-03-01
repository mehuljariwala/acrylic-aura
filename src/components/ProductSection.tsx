"use client";
import { useRef } from "react";
import type { Product } from "@/data/products";
import ProductCard from "./ProductCard";

interface ProductSectionProps {
  title: string;
  products: Product[];
  seeAllCount?: number;
}

export default function ProductSection({ title, products, seeAllCount }: ProductSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = direction === "left" ? -400 : 400;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="py-6 px-4 md:px-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg md:text-xl font-semibold text-charcoal tracking-tight">
          {title}
        </h2>
        {seeAllCount && (
          <a href="#" className="text-sm text-charcoal hover:text-charcoal-light transition-colors">
            See All ({seeAllCount})
          </a>
        )}
      </div>

      <div className="relative group/section">
        {/* Left arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/3 -translate-y-1/2 z-10 w-9 h-9 bg-white/90 rounded-full shadow-md flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-opacity hover:bg-white"
          aria-label="Scroll left"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6"/></svg>
        </button>

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-snap-x pb-2"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/3 -translate-y-1/2 z-10 w-9 h-9 bg-white/90 rounded-full shadow-md flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-opacity hover:bg-white"
          aria-label="Scroll right"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </section>
  );
}
