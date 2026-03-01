import Link from "next/link";
import type { Product } from "@/data/products";

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1 mt-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            width="13"
            height="13"
            viewBox="0 0 20 20"
            fill={star <= Math.floor(rating) ? "#F59E0B" : star - 0.5 <= rating ? "#F59E0B" : "#E5E7EB"}
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-[11px] text-gray-500">
        {rating.toFixed(1)} ({count})
      </span>
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const slug = (product as Product & { slug?: string }).slug ?? product.id;

  return (
    <Link
      href={`/products/${slug}`}
      className="group shrink-0 w-[180px] md:w-[200px] snap-start"
    >
      <div className="relative overflow-hidden rounded-[0.6rem] bg-gray-50 aspect-square mb-2">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {product.badge && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
            {product.badge}
          </span>
        )}
        {product.discount && !product.badge && (
          <span className="absolute top-2 right-2 bg-gray-900 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
            {product.discount}
          </span>
        )}
      </div>

      <h3 className="text-[13px] text-charcoal leading-[1.3] line-clamp-2 group-hover:text-charcoal-light transition-colors">
        {product.name}
      </h3>

      <div className="flex items-center gap-2 mt-1">
        <span className="text-[14px] font-semibold text-charcoal">
          ₹{product.price.toLocaleString("en-IN")}
        </span>
        {product.originalPrice && (
          <span className="text-[12px] text-gray-400 line-through">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
        )}
        {product.discount && (
          <span className="text-[11px] font-semibold text-green-700 bg-green-50 px-1 rounded">
            {product.discount}
          </span>
        )}
      </div>

      {product.unit && (
        <p className="text-[11px] text-gray-400 mt-0.5">{product.unit}</p>
      )}

      {product.rating && product.reviewCount && (
        <StarRating rating={product.rating} count={product.reviewCount} />
      )}
    </Link>
  );
}
