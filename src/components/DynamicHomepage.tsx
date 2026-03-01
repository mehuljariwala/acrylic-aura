"use client";

import { useMemo } from "react";
import { useAdminStore, type HomepageSection, type AdminProduct } from "@/context/admin-store-context";
import HeroBanner from "./HeroBanner";
import ProductSection from "./ProductSection";
import CategoryBubbles from "./CategoryBubbles";
import CategoryCards from "./CategoryCards";
import PromoBanner from "./PromoBanner";
import TrustStrip from "./TrustStrip";
import InstagramSection from "./InstagramSection";
import type { Product } from "@/data/products";

function toProduct(p: AdminProduct): Product {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    discount: p.discount,
    unit: p.unit,
    rating: p.rating,
    reviewCount: p.reviewCount,
    image: p.image,
    badge: p.badge,
    slug: p.slug,
    description: p.description,
    material: p.material,
    width: p.width,
    care: p.care,
    images: p.images,
    colors: p.colors,
    category: p.category,
    inStock: p.inStock,
  };
}

type PromoBannerVariant =
  | "stud-earrings"
  | "fifty-off"
  | "thirty-off"
  | "festive-collection"
  | "personalized"
  | "gift-sets";

const VALID_PROMO_VARIANTS: PromoBannerVariant[] = [
  "stud-earrings",
  "fifty-off",
  "thirty-off",
  "festive-collection",
  "personalized",
  "gift-sets",
];

function isPromoBannerVariant(value: unknown): value is PromoBannerVariant {
  return typeof value === "string" && VALID_PROMO_VARIANTS.includes(value as PromoBannerVariant);
}

function RenderSection({
  section,
  products,
}: {
  section: HomepageSection;
  products: AdminProduct[];
}) {
  switch (section.type) {
    case "hero-banner":
      return <HeroBanner />;

    case "product-carousel": {
      const category = section.config.category as string | undefined;
      const limit = (section.config.limit as number | undefined) ?? 8;
      const showSeeAll = section.config.showSeeAll as boolean | undefined;
      const seeAllCount = section.config.seeAllCount as number | undefined;

      const sectionProducts = category
        ? products.filter((p) => p.category === category).slice(0, limit).map(toProduct)
        : products.slice(0, limit).map(toProduct);

      if (sectionProducts.length === 0) return null;

      return (
        <ProductSection
          title={section.title ?? category ?? "Products"}
          products={sectionProducts}
          seeAllCount={showSeeAll ? seeAllCount : undefined}
        />
      );
    }

    case "category-bubbles":
      return <CategoryBubbles />;

    case "category-cards":
      return <CategoryCards />;

    case "promo-banner": {
      const variant = section.config.variant;
      if (!isPromoBannerVariant(variant)) return null;
      return <PromoBanner variant={variant} />;
    }

    case "trust-strip":
      return <TrustStrip />;

    case "instagram":
      return <InstagramSection />;

    case "custom-html": {
      const html = section.config.html as string | undefined;
      if (!html) return null;
      return (
        <section
          className="py-4 px-4 md:px-6"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    default:
      return null;
  }
}

export default function DynamicHomepage() {
  const { getActiveSections, products, getActiveEvent } = useAdminStore();

  const activeEvent = useMemo(() => getActiveEvent(), [getActiveEvent]);

  const sections = useMemo(() => {
    if (activeEvent?.homepageOverride && activeEvent.homepageOverride.length > 0) {
      return [...activeEvent.homepageOverride]
        .filter((s) => s.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return getActiveSections();
  }, [activeEvent, getActiveSections]);

  if (sections.length === 0) {
    return <StaticFallback products={products} />;
  }

  return (
    <>
      {activeEvent?.announcementBar && (
        <div className="bg-[#B76E79] text-white text-center py-2 text-xs tracking-[0.15em] font-medium px-4 uppercase">
          {activeEvent.announcementBar}
        </div>
      )}
      {sections.map((section) => (
        <RenderSection key={section.id} section={section} products={products} />
      ))}
    </>
  );
}

function StaticFallback({ products }: { products: AdminProduct[] }) {
  const byCategory = (cat: string, limit = 8) =>
    products.filter((p) => p.category === cat).slice(0, limit).map(toProduct);

  const bestsellers = products
    .filter((p) => p.rating && p.rating >= 4.7)
    .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    .slice(0, 8)
    .map(toProduct);

  return (
    <>
      <HeroBanner />
      <CategoryBubbles />
      <ProductSection title="Bestsellers" products={bestsellers} seeAllCount={47} />
      <CategoryCards />
      <PromoBanner variant="personalized" />
      <ProductSection title="New Arrivals" products={byCategory("earrings")} seeAllCount={10} />
      <TrustStrip />
      <InstagramSection />
    </>
  );
}
