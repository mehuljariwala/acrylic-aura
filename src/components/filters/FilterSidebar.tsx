"use client";

import { useEffect } from "react";
import PriceFilter from "./PriceFilter";
import ColorFilter from "./ColorFilter";
import MaterialFilter from "./MaterialFilter";

export interface ActiveFilters {
  priceMin: number;
  priceMax: number;
  colors: string[];
  materials: string[];
  availability: "all" | "in-stock" | "out-of-stock";
}

interface FilterSidebarProps {
  filters: ActiveFilters;
  onFilterChange: (filters: ActiveFilters) => void;
  onClose?: () => void;
  isMobileOpen?: boolean;
  totalProducts: number;
}

export default function FilterSidebar({
  filters,
  onFilterChange,
  onClose,
  isMobileOpen = false,
  totalProducts,
}: FilterSidebarProps) {
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  const hasActiveFilters =
    filters.priceMin > 0 ||
    filters.priceMax < 15000 ||
    filters.colors.length > 0 ||
    filters.materials.length > 0 ||
    filters.availability !== "all";

  const handleReset = () => {
    onFilterChange({
      priceMin: 0,
      priceMax: 15000,
      colors: [],
      materials: [],
      availability: "all",
    });
  };

  const sidebarContent = (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-5 border-b border-gray-100">
        <h2 className="text-[15px] font-semibold text-charcoal tracking-wide">FILTERS</h2>
        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="text-[12px] text-gold hover:text-charcoal transition-colors underline"
            >
              Clear all
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:opacity-70 transition-opacity lg:hidden"
              aria-label="Close filters"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-2">
        <PriceFilter
          min={0}
          max={15000}
          currentMin={filters.priceMin}
          currentMax={filters.priceMax}
          onChange={(min, max) => onFilterChange({ ...filters, priceMin: min, priceMax: max })}
        />

        <ColorFilter
          selected={filters.colors}
          onChange={(colors) => onFilterChange({ ...filters, colors })}
        />

        <MaterialFilter
          selected={filters.materials}
          onChange={(materials) => onFilterChange({ ...filters, materials })}
        />

        <div className="border-b border-gray-100 pb-4">
          <div className="py-3">
            <span className="text-[13px] font-semibold text-charcoal tracking-wider uppercase">Availability</span>
          </div>
          <div className="space-y-1 mt-1">
            {(["all", "in-stock", "out-of-stock"] as const).map((option) => {
              const labels = { all: "All Products", "in-stock": "In Stock", "out-of-stock": "Out of Stock" };
              const isSelected = filters.availability === option;
              return (
                <label
                  key={option}
                  className="flex items-center gap-2.5 py-1 px-2 rounded cursor-pointer hover:bg-cream transition-colors group"
                >
                  <span
                    className={`w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center transition-colors ${
                      isSelected ? "bg-charcoal border-charcoal" : "border-gray-300 group-hover:border-charcoal"
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white block" />}
                  </span>
                  <input
                    type="radio"
                    className="sr-only"
                    checked={isSelected}
                    onChange={() => onFilterChange({ ...filters, availability: option })}
                  />
                  <span className="text-[13px] text-charcoal">{labels[option]}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {onClose && (
        <div className="p-5 border-t border-gray-100 lg:hidden">
          <button
            onClick={onClose}
            className="w-full bg-charcoal text-white py-3 rounded-lg text-[14px] font-medium tracking-wide hover:bg-gold transition-colors"
          >
            Show {totalProducts} Products
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[280px] flex-shrink-0 sticky top-[140px] max-h-[calc(100vh-160px)] overflow-hidden border border-gray-100 rounded-xl bg-white">
        {sidebarContent}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-[85vw] max-w-[320px] bg-white shadow-2xl overflow-hidden">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
