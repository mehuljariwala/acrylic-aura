"use client";

const POSTS = [
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=300&h=300&fit=crop",
];

export default function InstagramSection() {
  return (
    <section className="py-8 px-4 md:px-8">
      <div className="text-center mb-5">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#B76E79] font-medium">
          @acrylicaura
        </p>
        <h2
          className="text-xl md:text-2xl tracking-[0.02em] mt-1"
          style={{ fontFamily: "var(--font-display)", fontWeight: 400, color: "#2D2D2D" }}
        >
          Follow Us on Instagram
        </h2>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {POSTS.map((src, i) => (
          <a
            key={i}
            href="#"
            className="group relative aspect-square overflow-hidden rounded-md"
          >
            <img
              src={src}
              alt={`@acrylicaura post ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-[#B76E79]/0 group-hover:bg-[#B76E79]/20 transition-colors duration-300 flex items-center justify-center">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="white"
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
