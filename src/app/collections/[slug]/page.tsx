"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PLPProductCard from "@/components/PLPProductCard";
import FilterSidebar, { ActiveFilters } from "@/components/filters/FilterSidebar";
import SortDropdown, { SortOption } from "@/components/filters/SortDropdown";
import {
  Product,
  allProducts,
  newArrivals,
  getProductsByCategory,
} from "@/data/products";

type ExtendedProduct = Product;

const COLLECTION_META: Record<string, { name: string; description: string }> = {
  earrings: { name: "Earrings", description: "Handcrafted acrylic earrings for every occasion" },
  "statement-earrings": { name: "Statement Earrings", description: "Bold, oversized statement pieces" },
  studs: { name: "Studs", description: "Minimal acrylic studs for everyday wear" },
  hoops: { name: "Hoops", description: "Lightweight acrylic and resin hoop earrings" },
  personalized: { name: "Personalized", description: "Custom name and initial jewelry" },
  bridal: { name: "Bridal", description: "Handcrafted jewelry for your special ceremonies" },
  sets: { name: "Sets", description: "Curated multi-pair earring sets" },
  "new-arrivals": { name: "New Arrivals", description: "Fresh designs from our Surat studio" },
  "best-sellers": { name: "Best Sellers", description: "Our most loved acrylic earrings" },
};

const FALLBACK_MAP: Record<string, ExtendedProduct[]> = {
  earrings: getProductsByCategory("earrings"),
  "statement-earrings": getProductsByCategory("statement-earrings"),
  studs: getProductsByCategory("studs"),
  hoops: getProductsByCategory("hoops"),
  personalized: getProductsByCategory("personalized"),
  bridal: getProductsByCategory("bridal"),
  sets: getProductsByCategory("sets"),
  "new-arrivals": newArrivals,
  "best-sellers": allProducts.filter((p) => p.badge === "Bestseller").slice(0, 12),
};

const DEFAULT_FILTERS: ActiveFilters = {
  priceMin: 0,
  priceMax: 15000,
  colors: [],
  materials: [],
  availability: "all",
};

const ITEMS_PER_PAGE = 12;

function parseFiltersFromParams(params: URLSearchParams): ActiveFilters & { sort: SortOption } {
  return {
    priceMin: parseInt(params.get("priceMin") ?? "0") || 0,
    priceMax: parseInt(params.get("priceMax") ?? "15000") || 15000,
    colors: params.get("colors") ? params.get("colors")!.split(",").filter(Boolean) : [],
    materials: params.get("materials") ? params.get("materials")!.split(",").filter(Boolean) : [],
    availability: (params.get("availability") as ActiveFilters["availability"]) ?? "all",
    sort: (params.get("sort") as SortOption) ?? "featured",
  };
}

function ActiveFilterPills({
  filters,
  onRemove,
  onReset,
}: {
  filters: ActiveFilters;
  onRemove: (key: string, value?: string) => void;
  onReset: () => void;
}) {
  const pills: { label: string; key: string; value?: string }[] = [];

  if (filters.priceMin > 0 || filters.priceMax < 15000) {
    pills.push({
      label: `₹${filters.priceMin.toLocaleString("en-IN")} – ₹${filters.priceMax.toLocaleString("en-IN")}`,
      key: "price",
    });
  }
  filters.colors.forEach((c) => pills.push({ label: c, key: "color", value: c }));
  filters.materials.forEach((m) => pills.push({ label: m, key: "material", value: m }));
  if (filters.availability !== "all") {
    pills.push({
      label: filters.availability === "in-stock" ? "In Stock" : "Out of Stock",
      key: "availability",
    });
  }

  if (pills.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {pills.map((pill, i) => (
        <button
          key={i}
          onClick={() => onRemove(pill.key, pill.value)}
          className="flex items-center gap-1.5 bg-cream text-charcoal text-[12px] px-3 py-1.5 rounded-full border border-gray-200 hover:border-charcoal transition-colors group"
        >
          {pill.label}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="group-hover:stroke-red-500 transition-colors"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      ))}
      <button
        onClick={onReset}
        className="text-[12px] text-charcoal-light underline hover:text-charcoal transition-colors px-1"
      >
        Clear all
      </button>
    </div>
  );
}

export default function CollectionPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : (params.slug ?? "");

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const initialState = parseFiltersFromParams(searchParams);
  const [filters, setFilters] = useState<ActiveFilters>({
    priceMin: initialState.priceMin,
    priceMax: initialState.priceMax,
    colors: initialState.colors,
    materials: initialState.materials,
    availability: initialState.availability,
  });
  const [sort, setSort] = useState<SortOption>(initialState.sort);

  const meta = COLLECTION_META[slug] ?? { name: slug.replace(/-/g, " "), description: "" };

  const rawProducts = useMemo((): ExtendedProduct[] => {
    const byCategory = getProductsByCategory(slug);
    if (byCategory.length > 0) return byCategory;

    return FALLBACK_MAP[slug] ?? newArrivals;
  }, [slug]);

  const filteredProducts = useMemo(() => {
    let result = rawProducts.filter((p) => {
      if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
      if (filters.availability === "in-stock" && p.inStock === false) return false;
      if (filters.availability === "out-of-stock" && p.inStock !== false) return false;
      if (filters.colors.length > 0) {
        const nameLower = p.name.toLowerCase();
        const hasColor = filters.colors.some((c) => nameLower.includes(c.toLowerCase()));
        if (!hasColor) return false;
      }
      if (filters.materials.length > 0) {
        const nameLower = p.name.toLowerCase();
        const hasMaterial = filters.materials.some((m) => nameLower.includes(m.toLowerCase()));
        if (!hasMaterial) return false;
      }
      return true;
    });

    switch (sort) {
      case "price-asc":
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result = [...result].filter((p) => p.badge === "New").concat(result.filter((p) => p.badge !== "New"));
        break;
      case "rating":
        result = [...result].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "best-selling":
        result = [...result].sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
        break;
      default:
        break;
    }

    return result;
  }, [rawProducts, filters, sort]);

  const paginatedProducts = useMemo(
    () => filteredProducts.slice(0, page * ITEMS_PER_PAGE),
    [filteredProducts, page]
  );

  const hasMore = paginatedProducts.length < filteredProducts.length;

  const syncToUrl = useCallback(
    (newFilters: ActiveFilters, newSort: SortOption) => {
      const params = new URLSearchParams();
      if (newFilters.priceMin > 0) params.set("priceMin", String(newFilters.priceMin));
      if (newFilters.priceMax < 15000) params.set("priceMax", String(newFilters.priceMax));
      if (newFilters.colors.length > 0) params.set("colors", newFilters.colors.join(","));
      if (newFilters.materials.length > 0) params.set("materials", newFilters.materials.join(","));
      if (newFilters.availability !== "all") params.set("availability", newFilters.availability);
      if (newSort !== "featured") params.set("sort", newSort);
      const queryString = params.toString();
      router.replace(queryString ? `?${queryString}` : window.location.pathname, { scroll: false });
    },
    [router]
  );

  const handleFilterChange = (newFilters: ActiveFilters) => {
    setFilters(newFilters);
    setPage(1);
    syncToUrl(newFilters, sort);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort);
    setPage(1);
    syncToUrl(filters, newSort);
  };

  const handleRemovePill = (key: string, value?: string) => {
    let updated = { ...filters };
    if (key === "price") {
      updated = { ...updated, priceMin: 0, priceMax: 15000 };
    } else if (key === "color" && value) {
      updated = { ...updated, colors: filters.colors.filter((c) => c !== value) };
    } else if (key === "material" && value) {
      updated = { ...updated, materials: filters.materials.filter((m) => m !== value) };
    } else if (key === "availability") {
      updated = { ...updated, availability: "all" };
    }
    handleFilterChange(updated);
  };

  const handleResetFilters = () => {
    handleFilterChange(DEFAULT_FILTERS);
  };

  const hasActiveFilters =
    filters.priceMin > 0 ||
    filters.priceMax < 15000 ||
    filters.colors.length > 0 ||
    filters.materials.length > 0 ||
    filters.availability !== "all";

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-charcoal-light mb-6">
          <a href="/" className="hover:text-charcoal transition-colors">Home</a>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
          <a href="/collections" className="hover:text-charcoal transition-colors">Collections</a>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
          <span className="text-charcoal font-medium">{meta.name}</span>
        </nav>

        <div className="mb-6">
          <h1
            className="text-3xl sm:text-4xl text-charcoal mb-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {meta.name}
          </h1>
          {meta.description && (
            <p className="text-[14px] text-charcoal-light max-w-xl">{meta.description}</p>
          )}
          <p className="text-[13px] text-charcoal-light mt-1">
            {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>

        <div className="flex gap-6">
          <FilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onClose={() => setIsMobileFilterOpen(false)}
            isMobileOpen={isMobileFilterOpen}
            totalProducts={filteredProducts.length}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-4 mb-4">
              <button
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-2 text-[13px] text-charcoal hover:border-charcoal transition-colors"
                aria-label="Open filters"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="14" y2="12" />
                  <line x1="4" y1="18" x2="9" y2="18" />
                </svg>
                Filters
                {hasActiveFilters && (
                  <span className="w-5 h-5 rounded-full bg-charcoal text-white text-[10px] flex items-center justify-center">
                    {
                      (filters.priceMin > 0 || filters.priceMax < 15000 ? 1 : 0) +
                      filters.colors.length +
                      filters.materials.length +
                      (filters.availability !== "all" ? 1 : 0)
                    }
                  </span>
                )}
              </button>

              <div className="ml-auto">
                <SortDropdown value={sort} onChange={handleSortChange} />
              </div>
            </div>

            <ActiveFilterPills
              filters={filters}
              onRemove={handleRemovePill}
              onReset={handleResetFilters}
            />

            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#D4D4D4"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mb-4"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <h2
                  className="text-xl text-charcoal mb-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  No products found
                </h2>
                <p className="text-[14px] text-charcoal-light mb-6 max-w-sm">
                  Try adjusting your filters or browse the full collection.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 bg-charcoal text-white text-[13px] rounded-lg hover:bg-gold transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-2 gap-y-6 sm:gap-x-4">
                  {paginatedProducts.map((product) => (
                    <PLPProductCard key={product.id} product={product} />
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center mt-12">
                    <button
                      onClick={() => setPage((p) => p + 1)}
                      className="px-10 py-3 border border-charcoal text-charcoal text-[13px] tracking-widest rounded-lg hover:bg-charcoal hover:text-white transition-colors font-medium"
                    >
                      Load More
                    </button>
                  </div>
                )}

                {!hasMore && filteredProducts.length > ITEMS_PER_PAGE && (
                  <p className="text-center text-[13px] text-charcoal-light mt-10">
                    You&rsquo;ve seen all {filteredProducts.length} products
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
