"use client";
import { categoryCards } from "@/data/products";

export default function CategoryCards() {
  return (
    <section className="py-8 px-4 md:px-8">
      <h2
        className="text-center text-2xl md:text-3xl tracking-[0.02em] mb-6"
        style={{ fontFamily: "var(--font-display)", fontWeight: 400, color: "#2D2D2D" }}
      >
        Shop by Category
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {categoryCards.map((cat) => (
          <a
            key={cat.name}
            href={cat.href}
            className="group relative h-[200px] md:h-[240px] rounded-lg overflow-hidden"
          >
            <img
              src={cat.image}
              alt={cat.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
              <h3
                className="text-white text-sm md:text-base tracking-[0.15em] uppercase"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat.name}
              </h3>
              <span className="text-white/70 text-[10px] tracking-[0.2em] uppercase mt-1 block opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Shop Now
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
