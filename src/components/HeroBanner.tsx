"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const slides = [
  {
    label: "New Collection",
    title: "Handcrafted",
    titleAccent: "Acrylic Earrings",
    subtitle: "Designed in India. Worn everywhere.",
    cta: "Shop Bestsellers",
    ctaLink: "/collections/earrings",
    bg: "linear-gradient(135deg, #1a1a1a 0%, #2D2D2D 40%, #3a2a2e 100%)",
    heroImage: "https://acrylicaura.com/wp-content/uploads/2026/02/bow-1-1-350x447.png",
    productImages: [
      "https://acrylicaura.com/wp-content/uploads/2026/02/flower-1-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/bow-1-1-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/love-1-350x447.png",
    ],
    accent: "#B76E79",
  },
  {
    label: "Personalized",
    title: "Make It",
    titleAccent: "Yours",
    subtitle: "Custom name & initial earrings, crafted just for you.",
    cta: "Personalize Now",
    ctaLink: "/collections/personalized",
    bg: "linear-gradient(135deg, #FDF5F3 0%, #F5E6E8 40%, #E8C4C8 100%)",
    heroImage: "https://acrylicaura.com/wp-content/uploads/2026/02/SHILPI-CUSTOM-350x447.png",
    productImages: [
      "https://acrylicaura.com/wp-content/uploads/2026/02/SHILPI-CUSTOM-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/namw-earring-350x447.png",
    ],
    accent: "#B76E79",
    dark: true,
  },
  {
    label: "Bestsellers",
    title: "Statement",
    titleAccent: "Pieces",
    subtitle: "Bold. Beautiful. Lightweight. Turn heads effortlessly.",
    cta: "Explore Collection",
    ctaLink: "/collections/statement-earrings",
    bg: "linear-gradient(135deg, #B76E79 0%, #C88891 40%, #D4A0A7 100%)",
    heroImage: "https://acrylicaura.com/wp-content/uploads/2026/02/dimond-ear-350x447.png",
    productImages: [
      "https://acrylicaura.com/wp-content/uploads/2026/02/dimond-ear-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/square-dimond-1-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/r1-350x447.png",
    ],
    accent: "#fff",
  },
  {
    label: "Bridal Edit",
    title: "For the",
    titleAccent: "Dulhaniya",
    subtitle: "Handpainted bridal earrings for your most special day.",
    cta: "Shop Bridal",
    ctaLink: "/collections/bridal",
    bg: "linear-gradient(135deg, #2D2D2D 0%, #3D3D3D 40%, #4a3a3e 100%)",
    heroImage: "https://acrylicaura.com/wp-content/uploads/2026/02/dulhaniya-pink-2-350x447.png",
    productImages: [
      "https://acrylicaura.com/wp-content/uploads/2026/02/dulhaniya-pink-2-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/dulh2-2-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/dulh1-350x447.png",
    ],
    accent: "#E8C4C8",
  },
  {
    label: "Trending",
    title: "Nature",
    titleAccent: "Inspired",
    subtitle: "Leaves, florals & organic shapes — straight from nature.",
    cta: "Shop Nature Edit",
    ctaLink: "/collections/earrings",
    bg: "linear-gradient(135deg, #2a3a2a 0%, #3a4a3a 40%, #2D3D2D 100%)",
    heroImage: "https://acrylicaura.com/wp-content/uploads/2026/02/leaf222112-350x447.png",
    productImages: [
      "https://acrylicaura.com/wp-content/uploads/2026/02/leaf222112-350x447.png",
      "https://acrylicaura.com/wp-content/uploads/2026/02/green-big-circle-3-350x447.png",
    ],
    accent: "#8FBC8F",
  },
  {
    label: "New Drops",
    title: "Nian by",
    titleAccent: "Nidhi",
    subtitle: "Curated collection of premium acrylic earrings & sets.",
    cta: "Shop New Drops",
    ctaLink: "/collections/statement-earrings",
    bg: "linear-gradient(135deg, #1C1C2E 0%, #2D2D44 40%, #3D3050 100%)",
    heroImage: "https://www.nianbynidhi.in/cdn/shop/files/IMG_2251.jpg?v=1770818327&width=533",
    productImages: [
      "https://www.nianbynidhi.in/cdn/shop/files/IMG_2251.jpg?v=1770818327&width=533",
      "https://www.nianbynidhi.in/cdn/shop/files/IMG_2416.jpg?v=1771420471&width=533",
      "https://www.nianbynidhi.in/cdn/shop/files/IMG_2420.jpg?v=1771420660&width=533",
    ],
    accent: "#C9A0DC",
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const touchStart = useRef(0);
  const touchEnd = useRef(0);

  const goTo = useCallback(
    (index: number) => {
      if (isAnimating || index === current) return;
      setIsAnimating(true);
      setTimeout(() => {
        setCurrent(index);
        setTimeout(() => setIsAnimating(false), 50);
      }, 300);
    },
    [current, isAnimating]
  );

  const goNext = useCallback(() => {
    goTo((current + 1) % slides.length);
  }, [current, goTo]);

  const goPrev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length);
  }, [current, goTo]);

  useEffect(() => {
    const timer = setInterval(goNext, 5500);
    return () => clearInterval(timer);
  }, [goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    const diff = touchStart.current - touchEnd.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
  };

  const slide = slides[current];
  const isDark = !slide.dark;
  const textColor = isDark ? "#fff" : "#2D2D2D";
  const mutedColor = isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
  const glassLight = isDark ? "rgba(255,255,255," : "rgba(0,0,0,";

  return (
    <section
      className="relative w-full overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── MOBILE LAYOUT ── */}
      <div className="md:hidden relative h-[520px]">
        <div
          className="absolute inset-0 transition-all duration-600 ease-out"
          style={{ background: slide.bg }}
        />

        {/* Product image — right-aligned, large */}
        <div
          className={`absolute right-[-30px] bottom-0 w-[280px] h-[380px] transition-all duration-500 ease-out ${
            isAnimating ? "opacity-0 scale-95" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={slide.heroImage}
            alt=""
            className="w-full h-full object-contain object-bottom drop-shadow-2xl"
            loading="eager"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(to right, ${slide.bg.includes("#FDF5F3") ? "#F5E6E8" : slide.bg.includes("#B76E79") ? "#C88891" : slide.bg.split(",")[1]?.split(" ")[1] || "#2D2D2D"} 0%, transparent 35%)`,
            }}
          />
        </div>

        {/* Accent ring deco behind product */}
        <div
          className="absolute right-[40px] bottom-[80px] w-[200px] h-[200px] rounded-full border opacity-10 transition-all duration-700"
          style={{ borderColor: slide.accent }}
        />
        <div
          className="absolute right-[70px] bottom-[110px] w-[140px] h-[140px] rounded-full border opacity-[0.06] transition-all duration-700"
          style={{ borderColor: slide.accent }}
        />

        {/* Text content — left-aligned, overlaying */}
        <div
          className={`relative z-10 flex flex-col justify-end h-full pb-[100px] px-5 transition-all duration-400 ease-out ${
            isAnimating ? "opacity-0 -translate-y-3" : "opacity-100 translate-y-0"
          }`}
        >
          <span
            className="inline-flex w-fit text-[9px] tracking-[0.25em] uppercase mb-3 px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{
              color: slide.accent,
              border: `1px solid ${glassLight}0.12)`,
              backgroundColor: `${glassLight}0.06)`,
            }}
          >
            {slide.label}
          </span>

          <h1
            className="text-[32px] leading-[1.05] tracking-[0.01em]"
            style={{ fontFamily: "var(--font-display)", fontWeight: 400, color: textColor }}
          >
            {slide.title}
            <br />
            <span style={{ color: slide.accent, fontStyle: "italic" }}>
              {slide.titleAccent}
            </span>
          </h1>

          <p
            className="mt-2.5 text-[13px] tracking-wide font-light max-w-[200px] leading-relaxed"
            style={{ fontFamily: "var(--font-body)", color: mutedColor }}
          >
            {slide.subtitle}
          </p>

          <a
            href={slide.ctaLink}
            className="mt-5 inline-flex w-fit items-center gap-2 px-5 py-2.5 text-[10px] font-semibold tracking-[0.14em] uppercase transition-all duration-300 rounded-sm"
            style={{
              fontFamily: "var(--font-body)",
              background: isDark ? "#fff" : "#2D2D2D",
              color: isDark ? "#2D2D2D" : "#fff",
            }}
          >
            {slide.cta}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </a>
        </div>

        {/* Mini product strip — bottom of mobile */}
        <div
          className={`absolute bottom-3 left-0 right-0 z-10 flex items-center justify-center gap-2 px-5 transition-all duration-400 ${
            isAnimating ? "opacity-0" : "opacity-100"
          }`}
        >
          {slides.map((s, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`relative rounded-xl overflow-hidden transition-all duration-300 flex-shrink-0 ${
                i === current
                  ? "w-[42px] h-[42px]"
                  : "w-[34px] h-[34px] opacity-50"
              }`}
              style={{
                boxShadow: i === current
                  ? `0 0 0 2px ${slide.accent}, 0 0 0 3px rgba(255,255,255,0.3)`
                  : "none",
              }}
              aria-label={`Go to slide ${i + 1}`}
            >
              <img
                src={s.heroImage}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {i !== current && (
                <div className="absolute inset-0 bg-black/30" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── DESKTOP LAYOUT ── */}
      <div className="hidden md:block relative h-[540px] lg:h-[580px]">
        <div
          className="absolute inset-0 transition-all duration-700 ease-out"
          style={{ background: slide.bg }}
        />

        {/* Grain texture */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Accent glow */}
        <div
          className="absolute top-1/2 right-[15%] -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 transition-all duration-700"
          style={{ backgroundColor: slide.accent }}
        />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-12 flex items-center">
          <div className="grid grid-cols-2 gap-8 w-full items-center">
            {/* Left: Text */}
            <div
              className={`transition-all duration-500 ease-out ${
                isAnimating ? "opacity-0 -translate-x-8" : "opacity-100 translate-x-0"
              }`}
            >
              <span
                className="inline-block text-[10px] tracking-[0.3em] uppercase mb-4 px-3 py-1 rounded-full border"
                style={{
                  color: slide.accent,
                  borderColor: `${glassLight}0.12)`,
                  backgroundColor: `${glassLight}0.05)`,
                }}
              >
                {slide.label}
              </span>

              <h1
                className="text-5xl lg:text-6xl tracking-[0.02em] leading-[1.08] mt-2"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 400,
                  color: textColor,
                }}
              >
                {slide.title}
                <br />
                <span style={{ color: slide.accent, fontStyle: "italic" }}>
                  {slide.titleAccent}
                </span>
              </h1>

              <p
                className="mt-4 text-base tracking-wide font-light max-w-sm leading-relaxed"
                style={{ fontFamily: "var(--font-body)", color: mutedColor }}
              >
                {slide.subtitle}
              </p>

              <a
                href={slide.ctaLink}
                className="mt-6 inline-flex items-center gap-2.5 px-7 py-3 text-xs font-semibold tracking-[0.12em] uppercase transition-all duration-300 group"
                style={{
                  fontFamily: "var(--font-body)",
                  background: isDark ? "#fff" : "#2D2D2D",
                  color: isDark ? "#2D2D2D" : "#fff",
                }}
              >
                {slide.cta}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </a>
            </div>

            {/* Right: Product cards */}
            <div
              className={`flex items-end justify-center gap-4 h-[420px] transition-all duration-500 ease-out ${
                isAnimating ? "opacity-0 translate-x-12" : "opacity-100 translate-x-0"
              }`}
            >
              {slide.productImages.map((img, i) => {
                const isCenter = slide.productImages.length === 3 ? i === 1 : i === 0;
                const heights = slide.productImages.length === 3
                  ? ["h-[280px]", "h-[350px]", "h-[260px]"]
                  : ["h-[330px]", "h-[290px]"];
                return (
                  <div
                    key={i}
                    className={`relative ${heights[i]} w-[160px] lg:w-[180px] flex-shrink-0`}
                    style={{
                      transform: isCenter ? "translateY(-20px)" : "translateY(0)",
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-2xl overflow-hidden"
                      style={{
                        boxShadow: `0 25px 50px -12px rgba(0,0,0,0.35), 0 0 0 1px ${glassLight}0.06)`,
                      }}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover object-center"
                        loading={i === 0 ? "eager" : "lazy"}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: "linear-gradient(to top, rgba(0,0,0,0.12) 0%, transparent 40%)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Desktop nav arrows */}
        <button
          onClick={goPrev}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-sm transition-all duration-200 hover:scale-110"
          style={{
            background: `${glassLight}0.08)`,
            border: `1px solid ${glassLight}0.1)`,
            color: isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)",
          }}
          aria-label="Previous slide"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button
          onClick={goNext}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-sm transition-all duration-200 hover:scale-110"
          style={{
            background: `${glassLight}0.08)`,
            border: `1px solid ${glassLight}0.1)`,
            color: isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)",
          }}
          aria-label="Next slide"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        {/* Desktop slide indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
          <span
            className="text-[10px] tracking-[0.15em] font-medium tabular-nums"
            style={{ fontFamily: "var(--font-body)", color: `${glassLight}0.4)` }}
          >
            {String(current + 1).padStart(2, "0")}
          </span>
          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className="relative h-[3px] rounded-full transition-all duration-500 overflow-hidden"
                style={{
                  width: i === current ? 32 : 12,
                  background: `${glassLight}0.15)`,
                }}
                aria-label={`Go to slide ${i + 1}`}
              >
                {i === current && (
                  <span
                    className="absolute inset-0 rounded-full animate-[progress_5.5s_linear]"
                    style={{ background: slide.accent }}
                  />
                )}
              </button>
            ))}
          </div>
          <span
            className="text-[10px] tracking-[0.15em] font-medium tabular-nums"
            style={{ fontFamily: "var(--font-body)", color: `${glassLight}0.4)` }}
          >
            {String(slides.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
