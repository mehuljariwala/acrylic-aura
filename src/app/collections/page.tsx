import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface CollectionCard {
  slug: string;
  name: string;
  description: string;
  image: string;
  productCount: number;
  accent?: string;
}

const COLLECTIONS: CollectionCard[] = [
  {
    slug: "earrings",
    name: "Earrings",
    description: "Elegant acrylic earrings for every occasion",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&h=700&fit=crop",
    productCount: 124,
    accent: "#B76E79",
  },
  {
    slug: "statement-earrings",
    name: "Statement Earrings",
    description: "Bold designs that turn heads",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=700&fit=crop",
    productCount: 87,
    accent: "#2D2B7F",
  },
  {
    slug: "studs",
    name: "Studs",
    description: "Minimalist studs for everyday elegance",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&h=700&fit=crop",
    productCount: 52,
    accent: "#C4A4A0",
  },
  {
    slug: "hoops",
    name: "Hoops",
    description: "Classic hoops in modern styles",
    image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&h=700&fit=crop",
    productCount: 96,
    accent: "#D4C94A",
  },
  {
    slug: "personalized",
    name: "Personalized",
    description: "Custom jewelry made just for you",
    image: "https://images.unsplash.com/photo-1515562141589-67f0d727b750?w=600&h=700&fit=crop",
    productCount: 43,
    accent: "#B07070",
  },
  {
    slug: "bridal",
    name: "Bridal",
    description: "Exquisite pieces for your special day",
    image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=600&h=700&fit=crop",
    productCount: 68,
    accent: "#5A6B3C",
  },
  {
    slug: "sets",
    name: "Sets",
    description: "Coordinated jewelry sets for a complete look",
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&h=700&fit=crop",
    productCount: 55,
    accent: "#C41E3A",
  },
  {
    slug: "new-arrivals",
    name: "New Arrivals",
    description: "Fresh designs added weekly",
    image: "https://images.unsplash.com/photo-1528459105426-b9548367069b?w=600&h=700&fit=crop",
    productCount: 42,
    accent: "#7ECFB3",
  },
  {
    slug: "best-sellers",
    name: "Best Sellers",
    description: "Our most-loved pieces",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=700&fit=crop",
    productCount: 50,
    accent: "#F5A623",
  },
  {
    slug: "fifty-off",
    name: "50% Off Sale",
    description: "Incredible deals -- half the price",
    image: "https://images.unsplash.com/photo-1553532434-5ab5b6b84993?w=600&h=700&fit=crop",
    productCount: 38,
    accent: "#C41E3A",
  },
  {
    slug: "thirty-off",
    name: "30% Off Sale",
    description: "Great savings on curated picks",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=700&fit=crop",
    productCount: 29,
    accent: "#E8762A",
  },
];

function CollectionCardItem({ collection }: { collection: CollectionCard }) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="group block relative overflow-hidden rounded-xl bg-cream"
      aria-label={`Browse ${collection.name} — ${collection.productCount} products`}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <Image
          src={collection.image}
          alt={collection.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div
            className="inline-block w-1 h-5 rounded-full mb-2 transition-all duration-300 group-hover:h-7"
            style={{ backgroundColor: collection.accent ?? "#B76E79" }}
          />
          <h2
            className="text-white text-xl leading-tight mb-1"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {collection.name}
          </h2>
          <p className="text-white/75 text-[12px] mb-2">{collection.description}</p>
          <span className="inline-flex items-center gap-1.5 text-white/90 text-[12px] font-medium tracking-wide group-hover:gap-2.5 transition-all">
            {collection.productCount} products
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform group-hover:translate-x-1"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function AllCollectionsPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-charcoal-light mb-8">
          <a href="/" className="hover:text-charcoal transition-colors">Home</a>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
          <span className="text-charcoal font-medium">Collections</span>
        </nav>

        <div className="text-center mb-10">
          <h1
            className="text-4xl sm:text-5xl text-charcoal mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            All Collections
          </h1>
          <p className="text-[15px] text-charcoal-light max-w-lg mx-auto">
            Explore our curated range of handcrafted acrylic jewelry designed with love.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {COLLECTIONS.map((collection) => (
            <CollectionCardItem key={collection.slug} collection={collection} />
          ))}
        </div>

        <div className="mt-16 bg-cream rounded-2xl p-8 sm:p-12 text-center">
          <p className="text-[13px] text-gold tracking-widest font-medium mb-2">ACRYLIC AURA PROMISE</p>
          <h2
            className="text-2xl sm:text-3xl text-charcoal mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Handcrafted. Unique. Quality Assured.
          </h2>
          <p className="text-[14px] text-charcoal-light max-w-xl mx-auto">
            Every piece is handcrafted with premium acrylic and designed to make you shine.
            We guarantee quality, uniqueness, and timely delivery.
          </p>
          <div className="flex items-center justify-center gap-8 mt-8 flex-wrap">
            {[
              { icon: "🚚", label: "3-Day Delivery" },
              { icon: "✅", label: "Quality Tested" },
              { icon: "⭐", label: "25,000+ Reviews" },
              { icon: "🔄", label: "Easy Returns" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <span className="text-2xl">{icon}</span>
                <span className="text-[12px] text-charcoal-light font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
