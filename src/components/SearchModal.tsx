"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { allProducts } from "@/data/products";
import type { Product } from "@/data/products";

const POPULAR_SEARCHES = [
  "Floral earrings",
  "Custom name",
  "Bridal earrings",
  "Statement hoops",
  "Resin earrings",
  "Personalized studs",
];

const RECENT_KEY = "aa_recent_searches";
const MAX_RECENT = 5;

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_KEY);
      if (stored) setRecentSearches(JSON.parse(stored) as string[]);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 100);
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    const filtered = allProducts.filter((p) =>
      p.name.toLowerCase().includes(q)
    ).slice(0, 12);
    setResults(filtered);
  }, [query]);

  const saveRecentSearch = useCallback((term: string) => {
    const updated = [term, ...recentSearches.filter((r) => r !== term)].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }, [recentSearches]);

  const handleProductClick = (product: Product) => {
    saveRecentSearch(product.name.split(" ").slice(0, 3).join(" "));
    onClose();
    setQuery("");
  };

  const handlePopularClick = (term: string) => {
    setQuery(term);
    saveRecentSearch(term);
  };

  const clearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
  };

  const handleClose = () => {
    onClose();
    setQuery("");
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-all duration-300 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className={`absolute top-0 left-0 right-0 bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-y-0" : "-translate-y-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        {/* Search input */}
        <div className="max-w-3xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3 border-b-2 border-[#B76E79] pb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search earrings, hoops, bridal sets..."
              className="flex-1 text-lg text-charcoal placeholder-gray-300 focus:outline-none bg-transparent"
              autoComplete="off"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="text-gray-300 hover:text-gray-500 transition-colors"
                aria-label="Clear search"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
            <button
              onClick={handleClose}
              className="ml-2 text-gray-400 hover:text-charcoal transition-colors"
              aria-label="Close search"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Results / Suggestions */}
        <div className="max-w-3xl mx-auto px-4 pb-6 max-h-[70vh] overflow-y-auto">
          {query.trim() ? (
            <>
              {results.length > 0 ? (
                <>
                  <p className="text-xs text-gray-400 mb-4 tracking-wide uppercase">
                    {results.length} result{results.length !== 1 ? "s" : ""} for &quot;{query}&quot;
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {results.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${"slug" in product ? (product as Product & { slug?: string }).slug || product.id : product.id}`}
                        onClick={() => handleProductClick(product)}
                        className="group"
                      >
                        <div className="aspect-square rounded-lg overflow-hidden bg-gray-50 mb-2">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <p className="text-xs font-medium text-charcoal line-clamp-2 leading-snug group-hover:text-[#B76E79] transition-colors">
                          {product.name}
                        </p>
                        <p className="text-xs font-semibold text-[#B76E79] mt-1">
                          ₹{product.price.toLocaleString("en-IN")}
                        </p>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-400 text-sm">No results found for &quot;{query}&quot;</p>
                  <p className="text-gray-300 text-xs mt-1">Try a different search term</p>
                </div>
              )}
            </>
          ) : (
            <div className="py-2 space-y-6">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-gray-400 tracking-widest uppercase font-medium">Recent</p>
                    <button
                      onClick={clearRecent}
                      className="text-xs text-gray-300 hover:text-gray-500 transition-colors"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => handlePopularClick(term)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-full text-xs text-charcoal transition-colors"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="12 8 12 12 14 14" />
                          <path d="M3.05 11a9 9 0 1 0 .5-4.5" />
                        </svg>
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-400 tracking-widest uppercase font-medium mb-3">Popular Searches</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      onClick={() => handlePopularClick(term)}
                      className="px-4 py-2 border border-gray-200 rounded-full text-xs text-charcoal hover:border-[#B76E79] hover:text-[#B76E79] transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
