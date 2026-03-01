"use client";

import { useState } from "react";

interface MaterialFilterProps {
  selected: string[];
  onChange: (materials: string[]) => void;
}

const MATERIALS = [
  "Cotton",
  "Linen",
  "Cotton Linen",
  "Silk",
  "Chanderi Silk",
  "Banarasi Silk",
  "Georgette",
  "Organza",
  "Crepe",
  "Modal",
  "Chiffon",
  "Velvet",
  "Tissue",
  "Net",
];

export default function MaterialFilter({ selected, onChange }: MaterialFilterProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const displayedMaterials = showAll ? MATERIALS : MATERIALS.slice(0, 7);

  const toggle = (material: string) => {
    if (selected.includes(material)) {
      onChange(selected.filter((m) => m !== material));
    } else {
      onChange([...selected, material]);
    }
  };

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-between w-full py-3 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-[13px] font-semibold text-charcoal tracking-wider uppercase">Material</span>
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
          {displayedMaterials.map((material) => {
            const isChecked = selected.includes(material);
            return (
              <label
                key={material}
                className="flex items-center gap-2.5 py-1 px-2 rounded cursor-pointer hover:bg-cream transition-colors group"
              >
                <span
                  className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                    isChecked
                      ? "bg-charcoal border-charcoal"
                      : "border-gray-300 group-hover:border-charcoal"
                  }`}
                >
                  {isChecked && (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={isChecked}
                  onChange={() => toggle(material)}
                />
                <span className="text-[13px] text-charcoal">{material}</span>
              </label>
            );
          })}

          {MATERIALS.length > 7 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="text-[12px] text-gold hover:text-charcoal transition-colors mt-1 px-2"
            >
              {showAll ? "Show less" : `+ ${MATERIALS.length - 7} more`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
