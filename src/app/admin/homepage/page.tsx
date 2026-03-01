"use client";

import { useState, useRef, useCallback } from "react";
import { Modal } from "@/components/admin/Modal";

type SectionType =
  | "hero-banner"
  | "product-carousel"
  | "category-bubbles"
  | "category-cards"
  | "promo-banner"
  | "instagram"
  | "custom-html";

interface HomepageSection {
  id: string;
  type: SectionType;
  title: string;
  config: Record<string, unknown>;
  sortOrder: number;
  isActive: boolean;
}

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  gradient: string;
}

interface BubbleItem {
  id: string;
  name: string;
  color: string;
  link: string;
}

const SECTION_META: Record<SectionType, { label: string; description: string; icon: React.ReactNode; color: string }> = {
  "hero-banner": {
    label: "Hero Banner",
    description: "Full-width rotating image slides",
    color: "bg-violet-50 border-violet-200 text-violet-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  "product-carousel": {
    label: "Product Carousel",
    description: "Scrollable row of product cards",
    color: "bg-blue-50 border-blue-200 text-blue-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  "category-bubbles": {
    label: "Category Bubbles",
    description: "Circular category navigation",
    color: "bg-green-50 border-green-200 text-green-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" strokeWidth={1.5} />
        <circle cx="5" cy="12" r="2" strokeWidth={1.5} />
        <circle cx="19" cy="12" r="2" strokeWidth={1.5} />
        <circle cx="12" cy="5" r="2" strokeWidth={1.5} />
        <circle cx="12" cy="19" r="2" strokeWidth={1.5} />
      </svg>
    ),
  },
  "category-cards": {
    label: "Category Cards",
    description: "Large image category grid",
    color: "bg-amber-50 border-amber-200 text-amber-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  "promo-banner": {
    label: "Promo Banner",
    description: "Promotional banner with CTA",
    color: "bg-rose-50 border-rose-200 text-rose-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  instagram: {
    label: "Instagram Feed",
    description: "Latest Instagram posts grid",
    color: "bg-pink-50 border-pink-200 text-pink-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth={1.5} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth={2} strokeLinecap="round" />
      </svg>
    ),
  },
  "custom-html": {
    label: "Custom HTML",
    description: "Raw HTML / embed code block",
    color: "bg-gray-50 border-gray-200 text-gray-700",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
};

const DEFAULT_CONFIG: Record<SectionType, Record<string, unknown>> = {
  "hero-banner": {
    slides: [
      {
        id: "slide-1",
        title: "New Arrivals",
        subtitle: "Explore our latest collection",
        ctaText: "Shop Now",
        ctaLink: "/collections",
        gradient: "from-violet-600 to-purple-800",
      },
    ] as HeroSlide[],
  },
  "product-carousel": {
    title: "Featured Products",
    category: "all",
    maxItems: 8,
    showSeeAll: true,
  },
  "category-bubbles": {
    bubbles: [
      { id: "b1", name: "Earrings", color: "#D4A0A7", link: "/collections/earrings" },
      { id: "b2", name: "Studs", color: "#8B5CF6", link: "/collections/studs" },
    ] as BubbleItem[],
  },
  "category-cards": {
    title: "Shop by Category",
    columns: 3,
  },
  "promo-banner": {
    title: "Special Offer",
    subtitle: "Limited time deal",
    ctaText: "Grab It Now",
    ctaLink: "/collections",
    gradient: "from-[#D4A0A7] to-[#8B5CF6]",
    titleColor: "#ffffff",
    layout: "center",
  },
  instagram: {
    handle: "@acrylicaura",
    postCount: 6,
  },
  "custom-html": {
    html: "<!-- Your custom HTML here -->",
  },
};

function generateId(): string {
  return `section-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 ${
        checked ? "bg-[#D4A0A7]" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 mt-0.5 ${
          checked ? "translate-x-5.5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function DragHandle() {
  return (
    <div className="cursor-grab active:cursor-grabbing p-1 text-gray-300 hover:text-gray-500 shrink-0">
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <circle cx="9" cy="5" r="1.5" />
        <circle cx="15" cy="5" r="1.5" />
        <circle cx="9" cy="12" r="1.5" />
        <circle cx="15" cy="12" r="1.5" />
        <circle cx="9" cy="19" r="1.5" />
        <circle cx="15" cy="19" r="1.5" />
      </svg>
    </div>
  );
}

function HeroBannerPreview({ config }: { config: Record<string, unknown> }) {
  const slides = (config.slides as HeroSlide[]) ?? [];
  const slide = slides[0];
  if (!slide) return null;
  return (
    <div className={`rounded-lg h-20 bg-gradient-to-r ${slide.gradient} flex items-center px-4`}>
      <div>
        <p className="text-white font-bold text-sm">{slide.title}</p>
        <p className="text-white/70 text-xs">{slide.subtitle}</p>
        <span className="mt-1 inline-block bg-white/20 text-white text-[10px] px-2 py-0.5 rounded">
          {slide.ctaText}
        </span>
      </div>
      {slides.length > 1 && (
        <span className="ml-auto text-white/60 text-[10px]">+{slides.length - 1} more slides</span>
      )}
    </div>
  );
}

function ProductCarouselPreview({ config }: { config: Record<string, unknown> }) {
  return (
    <div className="flex gap-2 overflow-hidden h-16">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="shrink-0 w-12 h-12 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
          </svg>
        </div>
      ))}
      <div className="flex items-center text-[10px] text-gray-400 ml-1">
        {String(config.title ?? "Products")} · {String(config.maxItems ?? 8)} items
      </div>
    </div>
  );
}

function PromoBannerPreview({ config }: { config: Record<string, unknown> }) {
  return (
    <div className={`rounded-lg h-16 bg-gradient-to-r ${String(config.gradient ?? "from-amber-400 to-orange-500")} flex items-center justify-center`}>
      <div className="text-center">
        <p className="font-bold text-sm" style={{ color: String(config.titleColor ?? "#fff") }}>{String(config.title ?? "Promo")}</p>
        <p className="text-white/70 text-[10px]">{String(config.subtitle ?? "")}</p>
      </div>
    </div>
  );
}

function SectionPreview({ section }: { section: HomepageSection }) {
  switch (section.type) {
    case "hero-banner": return <HeroBannerPreview config={section.config} />;
    case "product-carousel": return <ProductCarouselPreview config={section.config} />;
    case "promo-banner": return <PromoBannerPreview config={section.config} />;
    case "category-bubbles":
      return (
        <div className="flex gap-3 items-center h-14">
          {((section.config.bubbles as BubbleItem[]) ?? []).map((b) => (
            <div key={b.id} className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 rounded-full border-2" style={{ borderColor: b.color, backgroundColor: b.color + "22" }} />
              <span className="text-[9px] text-gray-500">{b.name}</span>
            </div>
          ))}
        </div>
      );
    case "instagram":
      return (
        <div className="grid grid-cols-6 gap-1 h-12">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-pink-50 rounded border border-pink-100" />
          ))}
        </div>
      );
    case "custom-html":
      return (
        <div className="bg-gray-50 rounded border border-gray-200 h-14 flex items-center px-3">
          <code className="text-[10px] text-gray-400 truncate w-full">{String(section.config.html ?? "<!-- HTML -->")}
          </code>
        </div>
      );
    default:
      return (
        <div className="bg-gray-50 rounded border h-12 flex items-center justify-center text-xs text-gray-400">
          {SECTION_META[section.type].label} preview
        </div>
      );
  }
}

function HeroBannerConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  const slides = (config.slides as HeroSlide[]) ?? [];

  const addSlide = () => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      title: "New Slide",
      subtitle: "",
      ctaText: "Shop Now",
      ctaLink: "/collections",
      gradient: "from-blue-500 to-purple-600",
    };
    onChange({ ...config, slides: [...slides, newSlide] });
  };

  const updateSlide = (id: string, field: keyof HeroSlide, value: string) => {
    onChange({
      ...config,
      slides: slides.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    });
  };

  const removeSlide = (id: string) => {
    onChange({ ...config, slides: slides.filter((s) => s.id !== id) });
  };

  const GRADIENT_PRESETS = [
    "from-violet-600 to-purple-800",
    "from-blue-500 to-indigo-700",
    "from-rose-500 to-pink-700",
    "from-amber-400 to-orange-600",
    "from-emerald-500 to-teal-700",
    "from-[#D4A0A7] to-[#8B5CF6]",
  ];

  return (
    <div className="space-y-4">
      {slides.map((slide, idx) => (
        <div key={slide.id} className="border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Slide {idx + 1}</span>
            <button
              type="button"
              onClick={() => removeSlide(slide.id)}
              className="text-red-400 hover:text-red-600 text-xs"
            >
              Remove
            </button>
          </div>

          <div
            className={`h-16 rounded-lg bg-gradient-to-r ${slide.gradient} flex items-center px-4`}
          >
            <span className="text-white font-semibold text-sm">{slide.title || "Slide Title"}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Title</label>
              <input
                value={slide.title}
                onChange={(e) => updateSlide(slide.id, "title", e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Subtitle</label>
              <input
                value={slide.subtitle}
                onChange={(e) => updateSlide(slide.id, "subtitle", e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">CTA Text</label>
              <input
                value={slide.ctaText}
                onChange={(e) => updateSlide(slide.id, "ctaText", e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">CTA Link</label>
              <input
                value={slide.ctaLink}
                onChange={(e) => updateSlide(slide.id, "ctaLink", e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">Gradient</label>
            <div className="flex gap-2 flex-wrap">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateSlide(slide.id, "gradient", g)}
                  className={`w-8 h-8 rounded-full bg-gradient-to-r ${g} ${
                    slide.gradient === g ? "ring-2 ring-offset-2 ring-[#D4A0A7]" : ""
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addSlide}
        className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#D4A0A7] hover:text-[#D4A0A7] transition-colors"
      >
        + Add Slide
      </button>
    </div>
  );
}

function ProductCarouselConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  const CATEGORIES = ["all", "earrings", "statement-earrings", "studs", "hoops", "personalized", "bridal", "sets"];

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-medium text-gray-600">Section Title</label>
        <input
          value={String(config.title ?? "")}
          onChange={(e) => onChange({ ...config, title: e.target.value })}
          className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600">Category</label>
        <select
          value={String(config.category ?? "all")}
          onChange={(e) => onChange({ ...config, category: e.target.value })}
          className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All Products" : c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600">Max Items</label>
        <input
          type="number"
          min={2}
          max={20}
          value={Number(config.maxItems ?? 8)}
          onChange={(e) => onChange({ ...config, maxItems: Number(e.target.value) })}
          className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
        />
      </div>
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <span className="text-sm text-gray-700">Show "See All" button</span>
        <Toggle
          checked={Boolean(config.showSeeAll)}
          onChange={(v) => onChange({ ...config, showSeeAll: v })}
        />
      </div>
    </div>
  );
}

function PromoBannerConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  const GRADIENTS = [
    "from-[#D4A0A7] to-[#8B5CF6]",
    "from-rose-500 to-pink-700",
    "from-amber-400 to-orange-600",
    "from-emerald-500 to-teal-700",
    "from-blue-500 to-indigo-700",
    "from-gray-800 to-gray-900",
  ];

  return (
    <div className="space-y-4">
      <div
        className={`h-20 rounded-xl bg-gradient-to-r ${String(config.gradient ?? "from-amber-400 to-orange-500")} flex items-center justify-center`}
      >
        <div className="text-center">
          <p className="font-bold" style={{ color: String(config.titleColor ?? "#fff") }}>
            {String(config.title ?? "Promo Title")}
          </p>
          <p className="text-white/70 text-sm">{String(config.subtitle ?? "")}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-gray-600">Title</label>
          <input
            value={String(config.title ?? "")}
            onChange={(e) => onChange({ ...config, title: e.target.value })}
            className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">Subtitle</label>
          <input
            value={String(config.subtitle ?? "")}
            onChange={(e) => onChange({ ...config, subtitle: e.target.value })}
            className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">CTA Text</label>
          <input
            value={String(config.ctaText ?? "")}
            onChange={(e) => onChange({ ...config, ctaText: e.target.value })}
            className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">CTA Link</label>
          <input
            value={String(config.ctaLink ?? "")}
            onChange={(e) => onChange({ ...config, ctaLink: e.target.value })}
            className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 block mb-2">Gradient</label>
        <div className="flex gap-2 flex-wrap">
          {GRADIENTS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange({ ...config, gradient: g })}
              className={`w-8 h-8 rounded-full bg-gradient-to-r ${g} ${
                config.gradient === g ? "ring-2 ring-offset-2 ring-[#D4A0A7]" : ""
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs font-medium text-gray-600">Title Color</label>
        <input
          type="color"
          value={String(config.titleColor ?? "#ffffff")}
          onChange={(e) => onChange({ ...config, titleColor: e.target.value })}
          className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
        />
        <span className="text-xs text-gray-500">{String(config.titleColor ?? "#ffffff")}</span>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600">Layout</label>
        <div className="mt-2 flex gap-2">
          {(["center", "split-left", "split-right"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onChange({ ...config, layout: l })}
              className={`flex-1 py-2 text-xs rounded-lg border transition-colors ${
                config.layout === l
                  ? "border-[#D4A0A7] bg-[#D4A0A7]/10 text-[#D4A0A7] font-medium"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {l === "center" ? "Centered" : l === "split-left" ? "Text Left" : "Text Right"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryBubblesConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  const bubbles = (config.bubbles as BubbleItem[]) ?? [];

  const addBubble = () => {
    const newBubble: BubbleItem = {
      id: `b-${Date.now()}`,
      name: "New Category",
      color: "#D4A0A7",
      link: "/collections",
    };
    onChange({ ...config, bubbles: [...bubbles, newBubble] });
  };

  const updateBubble = (id: string, field: keyof BubbleItem, value: string) => {
    onChange({
      ...config,
      bubbles: bubbles.map((b) => (b.id === id ? { ...b, [field]: value } : b)),
    });
  };

  const removeBubble = (id: string) => {
    onChange({ ...config, bubbles: bubbles.filter((b) => b.id !== id) });
  };

  return (
    <div className="space-y-3">
      {bubbles.map((bubble) => (
        <div key={bubble.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl">
          <div
            className="w-10 h-10 rounded-full border-2 shrink-0"
            style={{ borderColor: bubble.color, backgroundColor: bubble.color + "33" }}
          />
          <div className="flex-1 grid grid-cols-3 gap-2">
            <input
              placeholder="Name"
              value={bubble.name}
              onChange={(e) => updateBubble(bubble.id, "name", e.target.value)}
              className="px-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D4A0A7]"
            />
            <input
              placeholder="/link"
              value={bubble.link}
              onChange={(e) => updateBubble(bubble.id, "link", e.target.value)}
              className="px-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D4A0A7]"
            />
            <div className="flex items-center gap-1">
              <input
                type="color"
                value={bubble.color}
                onChange={(e) => updateBubble(bubble.id, "color", e.target.value)}
                className="w-7 h-7 rounded border border-gray-300 cursor-pointer"
              />
              <span className="text-[10px] text-gray-400">{bubble.color}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => removeBubble(bubble.id)}
            className="text-red-400 hover:text-red-600 shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addBubble}
        className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#D4A0A7] hover:text-[#D4A0A7] transition-colors"
      >
        + Add Bubble
      </button>
    </div>
  );
}

function CustomHtmlConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium text-gray-600">HTML Content</label>
        <textarea
          value={String(config.html ?? "")}
          onChange={(e) => onChange({ ...config, html: e.target.value })}
          rows={8}
          className="mt-1 w-full px-3 py-2 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
          placeholder="<!-- Your custom HTML here -->"
        />
      </div>
      <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
        <p className="text-xs font-medium text-gray-500 mb-2">Preview</p>
        <div
          className="text-sm prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: String(config.html ?? "") }}
        />
      </div>
    </div>
  );
}

function SectionConfigForm({
  type,
  config,
  onChange,
}: {
  type: SectionType;
  config: Record<string, unknown>;
  onChange: (c: Record<string, unknown>) => void;
}) {
  switch (type) {
    case "hero-banner": return <HeroBannerConfig config={config} onChange={onChange} />;
    case "product-carousel": return <ProductCarouselConfig config={config} onChange={onChange} />;
    case "promo-banner": return <PromoBannerConfig config={config} onChange={onChange} />;
    case "category-bubbles": return <CategoryBubblesConfig config={config} onChange={onChange} />;
    case "custom-html": return <CustomHtmlConfig config={config} onChange={onChange} />;
    default:
      return (
        <div className="text-sm text-gray-500 text-center py-8">
          Configuration for {SECTION_META[type].label} coming soon.
        </div>
      );
  }
}

const INITIAL_SECTIONS: HomepageSection[] = [
  {
    id: "section-1",
    type: "hero-banner",
    title: "Hero Banner",
    config: {
      slides: [
        {
          id: "slide-1",
          title: "New Collection",
          subtitle: "Explore handcrafted jewelry",
          ctaText: "Shop Now",
          ctaLink: "/collections",
          gradient: "from-violet-600 to-purple-800",
        },
      ],
    },
    sortOrder: 0,
    isActive: true,
  },
  {
    id: "section-2",
    type: "category-bubbles",
    title: "Category Navigation",
    config: {
      bubbles: [
        { id: "b1", name: "Earrings", color: "#D4A0A7", link: "/collections/earrings" },
        { id: "b2", name: "Studs", color: "#8B5CF6", link: "/collections/studs" },
        { id: "b3", name: "Hoops", color: "#EC4899", link: "/collections/hoops" },
      ],
    },
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "section-3",
    type: "product-carousel",
    title: "Featured Products",
    config: { title: "Featured Products", category: "all", maxItems: 8, showSeeAll: true },
    sortOrder: 2,
    isActive: true,
  },
];

export default function HomepageBuilderPage() {
  const [sections, setSections] = useState<HomepageSection[]>(INITIAL_SECTIONS);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  const [editConfig, setEditConfig] = useState<Record<string, unknown>>({});
  const [addingType, setAddingType] = useState<SectionType | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);

  const draggingId = useRef<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleActive = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const deleteSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
  };

  const openEdit = (section: HomepageSection) => {
    setEditingSection(section);
    setEditConfig({ ...section.config });
  };

  const saveEdit = () => {
    if (!editingSection) return;
    setSections((prev) =>
      prev.map((s) => (s.id === editingSection.id ? { ...s, config: editConfig } : s))
    );
    setEditingSection(null);
  };

  const addSection = (type: SectionType) => {
    const newSection: HomepageSection = {
      id: generateId(),
      type,
      title: SECTION_META[type].label,
      config: { ...DEFAULT_CONFIG[type] },
      sortOrder: sections.length,
      isActive: true,
    };
    setSections((prev) => [...prev, newSection]);
    setAddingType(null);
  };

  const handleDragStart = useCallback((id: string) => {
    draggingId.current = id;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  }, []);

  const handleDrop = useCallback((targetId: string) => {
    const sourceId = draggingId.current;
    if (!sourceId || sourceId === targetId) {
      setDragOverId(null);
      return;
    }

    setSections((prev) => {
      const items = [...prev];
      const fromIdx = items.findIndex((s) => s.id === sourceId);
      const toIdx = items.findIndex((s) => s.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = items.splice(fromIdx, 1);
      items.splice(toIdx, 0, moved);
      return items.map((s, i) => ({ ...s, sortOrder: i }));
    });

    draggingId.current = null;
    setDragOverId(null);
  }, []);

  const handleSave = () => {
    setSavedOk(true);
    setTimeout(() => setSavedOk(false), 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Homepage Builder</h1>
            <p className="text-sm text-gray-500 mt-0.5">Drag sections to reorder. Click edit to configure.</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Preview Homepage
            </a>
            <button
              onClick={handleSave}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                savedOk
                  ? "bg-green-500 text-white"
                  : "bg-[#D4A0A7] text-white hover:bg-[#c48a93]"
              }`}
            >
              {savedOk ? "Saved!" : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">
                Sections ({sections.filter((s) => s.isActive).length} active)
              </span>
            </div>

            {sections.map((section) => {
              const meta = SECTION_META[section.type];
              const isExpanded = expandedIds.has(section.id);
              const isDragTarget = dragOverId === section.id;

              return (
                <div
                  key={section.id}
                  draggable
                  onDragStart={() => handleDragStart(section.id)}
                  onDragOver={(e) => handleDragOver(e, section.id)}
                  onDrop={() => handleDrop(section.id)}
                  onDragLeave={() => setDragOverId(null)}
                  className={`bg-white rounded-xl shadow-sm border transition-all duration-150 ${
                    isDragTarget
                      ? "border-[#D4A0A7] shadow-md ring-2 ring-[#D4A0A7]/20"
                      : "border-gray-100"
                  } ${!section.isActive ? "opacity-60" : ""}`}
                >
                  {isDragTarget && (
                    <div className="h-0.5 bg-[#D4A0A7] rounded-full mx-4" />
                  )}

                  <div className="flex items-center gap-3 p-4">
                    <DragHandle />

                    <div className={`p-2 rounded-lg border ${meta.color}`}>
                      {meta.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 text-sm">{meta.label}</span>
                        {!section.isActive && (
                          <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 truncate">{meta.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Toggle
                        checked={section.isActive}
                        onChange={() => toggleActive(section.id)}
                      />
                      <button
                        onClick={() => openEdit(section)}
                        className="p-1.5 text-gray-400 hover:text-[#D4A0A7] hover:bg-[#D4A0A7]/10 rounded-lg transition-colors"
                        title="Edit section"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteSection(section.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete section"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      <button
                        onClick={() => toggleExpand(section.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <svg
                          className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-50 pt-3">
                      <SectionPreview section={section} />
                    </div>
                  )}
                </div>
              );
            })}

            {sections.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                </svg>
                <p className="font-medium">No sections yet</p>
                <p className="text-sm">Add a section from the panel on the right</p>
              </div>
            )}
          </div>

          <div className="w-72 shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-6">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm">Add Section</h2>
              <div className="grid grid-cols-2 gap-2">
                {(Object.entries(SECTION_META) as [SectionType, typeof SECTION_META[SectionType]][]).map(
                  ([type, meta]) => (
                    <button
                      key={type}
                      onClick={() => {
                        if (type === "instagram" || type === "category-cards") {
                          addSection(type);
                        } else {
                          setAddingType(type);
                        }
                      }}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-100 hover:border-[#D4A0A7] hover:bg-[#D4A0A7]/5 transition-all group text-center"
                    >
                      <span className={`p-2 rounded-lg border ${meta.color} group-hover:scale-110 transition-transform`}>
                        {meta.icon}
                      </span>
                      <span className="text-[11px] font-medium text-gray-600">{meta.label}</span>
                    </button>
                  )
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 text-center">
                  Drag sections to reorder. Toggle to show/hide on homepage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={!!editingSection}
        onClose={() => setEditingSection(null)}
        title={editingSection ? `Configure: ${SECTION_META[editingSection.type].label}` : ""}
        size="lg"
        footer={
          <>
            <button
              onClick={() => setEditingSection(null)}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={saveEdit}
              className="px-5 py-2 text-sm font-medium bg-[#D4A0A7] text-white rounded-xl hover:bg-[#c48a93]"
            >
              Apply Changes
            </button>
          </>
        }
      >
        {editingSection && (
          <SectionConfigForm
            type={editingSection.type}
            config={editConfig}
            onChange={setEditConfig}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!addingType}
        onClose={() => setAddingType(null)}
        title={addingType ? `Add ${SECTION_META[addingType].label}` : ""}
        size="lg"
        footer={
          <>
            <button
              onClick={() => setAddingType(null)}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => addingType && addSection(addingType)}
              className="px-5 py-2 text-sm font-medium bg-[#D4A0A7] text-white rounded-xl hover:bg-[#c48a93]"
            >
              Add Section
            </button>
          </>
        }
      >
        {addingType && (
          <SectionConfigForm
            type={addingType}
            config={{ ...DEFAULT_CONFIG[addingType] }}
            onChange={() => {}}
          />
        )}
      </Modal>
    </div>
  );
}
