"use client";

import { useState } from "react";

interface ColorOption {
  name: string;
  hex: string;
}

interface ColorFilterProps {
  selected: string[];
  onChange: (colors: string[]) => void;
}

const COLORS: ColorOption[] = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Ivory", hex: "#FFFFF0" },
  { name: "Cream", hex: "#F5F0EB" },
  { name: "Yellow", hex: "#F5C518" },
  { name: "Orange", hex: "#E8762A" },
  { name: "Red", hex: "#C41E3A" },
  { name: "Pink", hex: "#E8A0B4" },
  { name: "Purple", hex: "#7B4FA0" },
  { name: "Blue", hex: "#2D4FA0" },
  { name: "Teal", hex: "#2D9B8A" },
  { name: "Green", hex: "#3D7A4A" },
  { name: "Olive", hex: "#5A6B3C" },
  { name: "Brown", hex: "#7B4F30" },
  { name: "Beige", hex: "#C9B89A" },
  { name: "Grey", hex: "#8A8A8A" },
  { name: "Black", hex: "#1A1A1A" },
];

export default function ColorFilter({ selected, onChange }: ColorFilterProps) {
  const [isOpen, setIsOpen] = useState(true);

  const toggle = (colorName: string) => {
    if (selected.includes(colorName)) {
      onChange(selected.filter((c) => c !== colorName));
    } else {
      onChange([...selected, colorName]);
    }
  };

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-between w-full py-3 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-[13px] font-semibold text-charcoal tracking-wider uppercase">Color</span>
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
        <div className="grid grid-cols-6 gap-2 mt-1">
          {COLORS.map((color) => {
            const isSelected = selected.includes(color.name);
            const isLight = ["White", "Ivory", "Cream", "Yellow"].includes(color.name);
            return (
              <button
                key={color.name}
                title={color.name}
                onClick={() => toggle(color.name)}
                className={`relative w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                  isSelected ? "ring-2 ring-offset-2 ring-charcoal scale-110" : ""
                } ${isLight ? "border border-gray-200" : ""}`}
                style={{ backgroundColor: color.hex }}
                aria-label={`${isSelected ? "Remove" : "Add"} ${color.name} filter`}
                aria-pressed={isSelected}
              >
                {isSelected && (
                  <span
                    className={`absolute inset-0 flex items-center justify-center text-[10px] font-bold ${
                      isLight ? "text-charcoal" : "text-white"
                    }`}
                  >
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
