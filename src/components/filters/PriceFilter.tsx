"use client";

import { useState, useEffect } from "react";

interface PriceFilterProps {
  min: number;
  max: number;
  currentMin: number;
  currentMax: number;
  onChange: (min: number, max: number) => void;
}

const PRICE_RANGES = [
  { label: "Under ₹500", min: 0, max: 500 },
  { label: "₹500 – ₹1,000", min: 500, max: 1000 },
  { label: "₹1,000 – ₹3,000", min: 1000, max: 3000 },
  { label: "₹3,000 – ₹6,000", min: 3000, max: 6000 },
  { label: "Above ₹6,000", min: 6000, max: 15000 },
];

export default function PriceFilter({ min, max, currentMin, currentMax, onChange }: PriceFilterProps) {
  const [localMin, setLocalMin] = useState(String(currentMin));
  const [localMax, setLocalMax] = useState(String(currentMax));
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    setLocalMin(String(currentMin));
    setLocalMax(String(currentMax));
  }, [currentMin, currentMax]);

  const handleRangeClick = (rangeMin: number, rangeMax: number) => {
    onChange(rangeMin, Math.min(rangeMax, max));
  };

  const handleCustomApply = () => {
    const parsedMin = Math.max(min, parseInt(localMin) || min);
    const parsedMax = Math.min(max, parseInt(localMax) || max);
    if (parsedMin <= parsedMax) {
      onChange(parsedMin, parsedMax);
    }
  };

  const isRangeActive = (rangeMin: number, rangeMax: number) =>
    currentMin === rangeMin && currentMax === Math.min(rangeMax, max);

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-between w-full py-3 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-[13px] font-semibold text-charcoal tracking-wider uppercase">Price</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="space-y-1 mt-1">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.label}
              onClick={() => handleRangeClick(range.min, range.max)}
              className={`w-full text-left px-2 py-1.5 rounded text-[13px] transition-colors ${
                isRangeActive(range.min, range.max)
                  ? "bg-charcoal text-white"
                  : "text-charcoal-light hover:bg-cream hover:text-charcoal"
              }`}
            >
              {range.label}
            </button>
          ))}

          <div className="pt-3 flex gap-2 items-center">
            <div className="flex-1">
              <label className="block text-[11px] text-charcoal-light mb-1">Min (₹)</label>
              <input
                type="number"
                value={localMin}
                onChange={(e) => setLocalMin(e.target.value)}
                min={min}
                max={max}
                className="w-full border border-gray-200 rounded px-2 py-1.5 text-[13px] text-charcoal focus:outline-none focus:border-gold"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] text-charcoal-light mb-1">Max (₹)</label>
              <input
                type="number"
                value={localMax}
                onChange={(e) => setLocalMax(e.target.value)}
                min={min}
                max={max}
                className="w-full border border-gray-200 rounded px-2 py-1.5 text-[13px] text-charcoal focus:outline-none focus:border-gold"
              />
            </div>
            <button
              onClick={handleCustomApply}
              className="mt-4 px-3 py-1.5 bg-charcoal text-white text-[12px] rounded hover:bg-gold transition-colors"
            >
              Go
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
