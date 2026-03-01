"use client";

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  ReactNode,
} from "react";
import { allProducts, type Product } from "@/data/products";

interface SearchContextValue {
  searchQuery: string;
  searchResults: Product[];
  isSearchOpen: boolean;
  setSearchQuery: (query: string) => void;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

function fuzzyMatch(haystack: string, needle: string): boolean {
  if (!needle) return true;
  const h = normalize(haystack);
  const n = normalize(needle);

  if (h.includes(n)) return true;

  const words = n.split(/\s+/).filter(Boolean);
  return words.every((word) => h.includes(word));
}

function scoreProduct(product: Product, query: string): number {
  const norm = normalize(query);
  let score = 0;

  if (normalize(product.name).includes(norm)) score += 10;
  if (product.category && normalize(product.category).includes(norm)) score += 6;
  if (product.material && normalize(product.material).includes(norm)) score += 4;
  if (product.description && normalize(product.description).includes(norm)) score += 2;

  return score;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchResults = useMemo<Product[]>(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed || trimmed.length < 2) return [];

    return allProducts
      .filter(
        (p) =>
          fuzzyMatch(p.name, trimmed) ||
          (p.category ? fuzzyMatch(p.category, trimmed) : false) ||
          (p.material ? fuzzyMatch(p.material, trimmed) : false) ||
          (p.description ? fuzzyMatch(p.description, trimmed) : false)
      )
      .sort((a, b) => scoreProduct(b, trimmed) - scoreProduct(a, trimmed))
      .slice(0, 20);
  }, [searchQuery]);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchQuery("");
  }, []);
  const toggleSearch = useCallback(() => setIsSearchOpen((prev) => !prev), []);

  return (
    <SearchContext.Provider
      value={{
        searchQuery,
        searchResults,
        isSearchOpen,
        setSearchQuery,
        openSearch,
        closeSearch,
        toggleSearch,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch must be used within SearchProvider");
  return ctx;
}
