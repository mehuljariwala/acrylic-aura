"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/data/products";

interface PLPProductCardProps {
  product: Product;
}

const COLOR_MAP: Record<string, string> = {
  white: "#FFFFFF",
  ivory: "#FFFFF0",
  cream: "#F5F0EB",
  yellow: "#F5C518",
  mustard: "#C9A100",
  orange: "#E8762A",
  red: "#C41E3A",
  pink: "#E8A0B4",
  "baby pink": "#F7C5D5",
  "dusty pink": "#D4A0A0",
  "soft magenta": "#C97BB2",
  purple: "#7B4FA0",
  blue: "#2D4FA0",
  "royal blue": "#2D3FA0",
  "midnight blue": "#1A2A5E",
  "steel blue": "#4A6FA0",
  "prussian blue": "#003153",
  "denim blue": "#1560BD",
  teal: "#2D9B8A",
  turquoise: "#40E0D0",
  green: "#3D7A4A",
  "sage green": "#7A9E7E",
  "emerald green": "#2E8B57",
  "lime green": "#32CD32",
  olive: "#5A6B3C",
  brown: "#7B4F30",
  "earthy brown": "#8B6340",
  beige: "#C9B89A",
  grey: "#8A8A8A",
  black: "#1A1A1A",
  gold: "#D4A0A7",
  "wine red": "#722F37",
  "merlot red": "#73343A",
  coral: "#E8704A",
  peach: "#FFDAB9",
  "rose red": "#C21E56",
  "barn red": "#7C0A02",
  "indian red": "#CD5C5C",
};

function resolveColor(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, hex] of Object.entries(COLOR_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return "#D4D4D4";
}

function extractColorsFromName(name: string): string[] {
  const found: string[] = [];
  const lower = name.toLowerCase();
  const sortedKeys = Object.keys(COLOR_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (lower.includes(key) && found.length < 4) {
      found.push(key);
    }
  }
  return found.length > 0 ? found : ["beige"];
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star;
        const half = !filled && rating >= star - 0.5;
        return (
          <svg key={star} width="11" height="11" viewBox="0 0 24 24" fill="none">
            {filled ? (
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill="#F5A623"
              />
            ) : half ? (
              <>
                <path
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  fill="#E5E5E5"
                />
                <clipPath id={`half-${star}`}>
                  <rect x="0" y="0" width="12" height="24" />
                </clipPath>
                <path
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  fill="#F5A623"
                  clipPath={`url(#half-${star})`}
                />
              </>
            ) : (
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill="#E5E5E5"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

export default function PLPProductCard({ product }: PLPProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const slug = product.slug ?? `product-${product.id}`;
  const href = `/products/${slug}`;

  const rawColors: string[] = product.colors
    ? product.colors.map((c) => (typeof c === "string" ? c : c.name))
    : extractColorsFromName(product.name);
  const displayColors = rawColors.slice(0, 4);
  const extraColors = rawColors.length - 4;

  const discountValue = product.discount
    ? parseInt(product.discount.replace(/[^0-9]/g, ""))
    : product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted((v) => !v);
  };

  return (
    <article
      className="group bg-white rounded-[0.75rem] overflow-hidden flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={href} className="block relative">
        <div className="relative aspect-square overflow-hidden rounded-[0.6rem] bg-cream">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-500 ${
              isHovered ? "scale-108" : "scale-100"
            }`}
            style={{ transform: isHovered ? "scale(1.08)" : "scale(1)" }}
          />

          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {discountValue > 0 && (
              <span className="bg-charcoal text-white text-[10px] font-medium px-2 py-0.5 rounded">
                -{discountValue}%
              </span>
            )}
            {product.badge === "New" && (
              <span className="bg-olive text-white text-[10px] font-medium px-2 py-0.5 rounded">
                New
              </span>
            )}
          </div>

          <button
            onClick={handleWishlist}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={isWishlisted ? "#C41E3A" : "none"}
              stroke={isWishlisted ? "#C41E3A" : "#404040"}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>

          <div
            className={`absolute bottom-0 left-0 right-0 z-10 transition-all duration-300 ${
              isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
            }`}
          >
            <button
              onClick={handleAddToCart}
              className={`w-full py-2.5 text-[12px] font-medium tracking-wider transition-colors ${
                addedToCart
                  ? "bg-olive text-white"
                  : "bg-charcoal text-white hover:bg-gold"
              }`}
            >
              {addedToCart ? "Added to Cart!" : "Quick Add"}
            </button>
          </div>
        </div>
      </Link>

      <div className="pt-3 pb-1 flex flex-col gap-1.5">
        <Link href={href}>
          <h3 className="text-[13px] text-charcoal leading-snug line-clamp-2 hover:text-gold transition-colors">
            {product.name}
          </h3>
        </Link>

        {displayColors.length > 0 && (
          <div className="flex items-center gap-1.5">
            {displayColors.map((color, i) => (
              <span
                key={i}
                title={color}
                className="w-3.5 h-3.5 rounded-full border border-gray-200 flex-shrink-0"
                style={{ backgroundColor: resolveColor(color) }}
              />
            ))}
            {extraColors > 0 && (
              <span className="text-[11px] text-charcoal-light">+{extraColors}</span>
            )}
          </div>
        )}

        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-[15px] font-semibold text-charcoal">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[12px] text-charcoal-light line-through">
              ₹{product.originalPrice.toLocaleString("en-IN")}
            </span>
          )}
          {product.unit && (
            <span className="text-[11px] text-charcoal-light">{product.unit}</span>
          )}
        </div>

        {product.rating !== undefined && (
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.rating} />
            {product.reviewCount !== undefined && product.reviewCount > 0 && (
              <span className="text-[11px] text-charcoal-light">({product.reviewCount})</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
