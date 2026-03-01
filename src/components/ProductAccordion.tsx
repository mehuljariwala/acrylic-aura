"use client";

import { useState } from "react";

export interface AccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
  defaultOpen?: boolean;
}

interface ProductAccordionProps {
  sections: AccordionSection[];
}

function AccordionItem({
  section,
  isOpen,
  onToggle,
}: {
  section: AccordionSection;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-4 text-left group"
        aria-expanded={isOpen}
        aria-controls={`accordion-${section.id}`}
        id={`accordion-btn-${section.id}`}
      >
        <span className="text-sm font-semibold text-charcoal uppercase tracking-wide group-hover:text-charcoal-light transition-colors">
          {section.title}
        </span>
        <span
          className="text-charcoal-light transition-transform duration-300 shrink-0 ml-4"
          style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
          aria-hidden="true"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>

      <div
        id={`accordion-${section.id}`}
        role="region"
        aria-labelledby={`accordion-btn-${section.id}`}
        className="overflow-hidden transition-all duration-300"
        style={{
          maxHeight: isOpen ? "600px" : "0px",
          opacity: isOpen ? 1 : 0,
          marginBottom: isOpen ? "16px" : "0px",
        }}
      >
        <div className="text-sm text-charcoal-light leading-relaxed pb-1">
          {section.content}
        </div>
      </div>
    </div>
  );
}

export default function ProductAccordion({ sections }: ProductAccordionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    new Set(sections.filter((s) => s.defaultOpen).map((s) => s.id))
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100 px-5">
      {sections.map((section) => (
        <AccordionItem
          key={section.id}
          section={section}
          isOpen={openIds.has(section.id)}
          onToggle={() => toggle(section.id)}
        />
      ))}
    </div>
  );
}
