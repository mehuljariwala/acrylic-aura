"use client";

interface PromoBannerProps {
  variant: "stud-earrings" | "fifty-off" | "thirty-off" | "festive-collection" | "personalized" | "gift-sets";
}

const bannerConfig: Record<string, {
  title: string;
  subtitle: string;
  cta: string;
  ctaLink: string;
  bg: string;
  titleColor: string;
  textColor: string;
  ctaStyle: "light" | "dark";
  image?: string;
}> = {
  "stud-earrings": {
    title: "Bridal Collection",
    subtitle: "Earrings crafted for your special day",
    cta: "Shop Bridal",
    ctaLink: "/collections/bridal",
    bg: "linear-gradient(135deg, #FDF5F3 0%, #E8C4C8 100%)",
    titleColor: "#B76E79",
    textColor: "#8B7355",
    ctaStyle: "dark",
    image: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600&h=400&fit=crop",
  },
  "fifty-off": {
    title: "Flat 50% Off",
    subtitle: "Statement earrings at half price",
    cta: "Shop Sale",
    ctaLink: "/collections/statement-earrings",
    bg: "linear-gradient(135deg, #B76E79 0%, #9B5B66 100%)",
    titleColor: "#FDF5F3",
    textColor: "#E8C4C8",
    ctaStyle: "light",
  },
  "thirty-off": {
    title: "30% Off Everything",
    subtitle: "Limited time — use code SAVE30",
    cta: "Shop Now",
    ctaLink: "/collections/earrings",
    bg: "linear-gradient(135deg, #2D2D2D 0%, #404040 100%)",
    titleColor: "#E8C4C8",
    textColor: "#D4A0A7",
    ctaStyle: "light",
  },
  "festive-collection": {
    title: "Statement Earrings",
    subtitle: "Bold pieces for every occasion",
    cta: "Explore",
    ctaLink: "/collections/statement-earrings",
    bg: "linear-gradient(135deg, #2D2D2D 0%, #3D3D3D 100%)",
    titleColor: "#D4A0A7",
    textColor: "#E8C4C8",
    ctaStyle: "light",
    image: "https://images.unsplash.com/photo-1599459183200-59c7687a0c70?w=600&h=400&fit=crop",
  },
  "personalized": {
    title: "Make It Yours",
    subtitle: "Custom name & initial earrings",
    cta: "Customize",
    ctaLink: "/collections/personalized",
    bg: "linear-gradient(135deg, #FDF5F3 0%, #E8C4C8 100%)",
    titleColor: "#B76E79",
    textColor: "#8B7355",
    ctaStyle: "dark",
    image: "https://images.unsplash.com/photo-1573408301185-9519f94816b5?w=600&h=400&fit=crop",
  },
  "gift-sets": {
    title: "Gift Sets",
    subtitle: "The perfect gift for someone special",
    cta: "Shop Sets",
    ctaLink: "/collections/sets",
    bg: "linear-gradient(135deg, #FFFBFA 0%, #FDF5F3 100%)",
    titleColor: "#B76E79",
    textColor: "#8B7355",
    ctaStyle: "dark",
  },
};

export default function PromoBanner({ variant }: PromoBannerProps) {
  const config = bannerConfig[variant];
  if (!config) return null;

  return (
    <section
      className="relative w-full h-[220px] md:h-[260px] overflow-hidden flex items-center"
      style={{ background: config.bg }}
    >
      {config.image && (
        <div className="hidden md:block absolute right-0 top-0 w-[40%] h-full">
          <img
            src={config.image}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
        </div>
      )}

      <div className="relative z-10 px-8 md:px-16 max-w-xl">
        <h2
          className="text-3xl md:text-4xl tracking-[0.02em]"
          style={{ fontFamily: "var(--font-display)", color: config.titleColor, fontWeight: 400 }}
        >
          {config.title}
        </h2>
        <p className="mt-2 text-sm font-light" style={{ color: config.textColor }}>
          {config.subtitle}
        </p>
        <a
          href={config.ctaLink}
          className={`mt-4 inline-flex items-center gap-2 px-6 py-2 text-xs font-medium tracking-[0.15em] uppercase transition-all duration-200 ${
            config.ctaStyle === "light"
              ? "bg-white text-[#2D2D2D] hover:bg-white/90"
              : "bg-[#2D2D2D] text-white hover:bg-[#404040]"
          }`}
        >
          {config.cta}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
