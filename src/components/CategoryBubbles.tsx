"use client";
import { categoryBubbles } from "@/data/products";

export default function CategoryBubbles() {
  const categories = categoryBubbles.filter((c) => !c.isLogo);

  return (
    <nav className="flex items-center justify-center gap-2 md:gap-3 py-5 px-4 overflow-x-auto scrollbar-hide">
      {categories.map((cat) => (
        <a
          key={cat.name}
          href={cat.href}
          className="shrink-0 px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.1em] uppercase border transition-all duration-200 hover:bg-[#B76E79] hover:text-white hover:border-[#B76E79]"
          style={{ borderColor: "#E8C4C8", color: "#2D2D2D" }}
        >
          {cat.name}
        </a>
      ))}
    </nav>
  );
}
