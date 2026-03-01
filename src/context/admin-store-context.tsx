"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  allProducts,
  newArrivals,
  categoryBubbles,
  categoryCards,
} from "@/data/products";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: string;
  unit?: string;
  rating?: number;
  reviewCount?: number;
  image: string;
  images: string[];
  badge?: string;
  description: string;
  material: string;
  width?: string;
  care: string;
  colors: { name: string; hex: string }[];
  category: string;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCollection {
  slug: string;
  name: string;
  description: string;
  bannerImage?: string;
  bannerGradient: string;
  productCategory: string;
  sortOrder: number;
  isActive: boolean;
}

export interface HomepageSection {
  id: string;
  type:
    | "hero-banner"
    | "product-carousel"
    | "category-bubbles"
    | "category-cards"
    | "promo-banner"
    | "trust-strip"
    | "instagram"
    | "custom-html";
  title?: string;
  config: Record<string, unknown>;
  sortOrder: number;
  isActive: boolean;
}

export interface Discount {
  id: string;
  name: string;
  type: "percentage" | "fixed" | "bogo" | "free-shipping";
  value: number;
  code?: string;
  appliesTo: "all" | "category" | "product";
  targetIds?: string[];
  minOrderValue?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageCount: number;
  usageLimit?: number;
}

export interface SiteEvent {
  id: string;
  name: string;
  type: "sale" | "launch" | "seasonal" | "flash-sale";
  startDate: string;
  endDate: string;
  isActive: boolean;
  homepageOverride?: HomepageSection[];
  announcementBar?: string;
  bannerConfig?: { title: string; subtitle: string; gradient: string };
  discountIds: string[];
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  items: {
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  shippingAddress: string;
  paymentMethod: string;
}

export interface SiteSettings {
  siteName: string;
  logo: string;
  announcementMessages: string[];
  freeShippingThreshold: number;
  currency: string;
  socialLinks: { platform: string; url: string }[];
  footerLinks: { label: string; href: string }[];
  paymentMethods: string[];
  metaTitle: string;
  metaDescription: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
}

// ─── Context Shape ─────────────────────────────────────────────────────────────

interface AdminStoreContextValue {
  products: AdminProduct[];
  collections: AdminCollection[];
  homepageSections: HomepageSection[];
  discounts: Discount[];
  events: SiteEvent[];
  orders: Order[];
  settings: SiteSettings;

  addProduct: (product: Omit<AdminProduct, "createdAt" | "updatedAt">) => void;
  updateProduct: (id: number, updates: Partial<AdminProduct>) => void;
  deleteProduct: (id: number) => void;
  getProduct: (id: number) => AdminProduct | undefined;
  getAllProducts: () => AdminProduct[];
  getProductsByCategory: (category: string) => AdminProduct[];

  addCollection: (collection: AdminCollection) => void;
  updateCollection: (slug: string, updates: Partial<AdminCollection>) => void;
  deleteCollection: (slug: string) => void;
  reorderCollections: (orderedSlugs: string[]) => void;

  addSection: (section: Omit<HomepageSection, "id">) => void;
  updateSection: (id: string, updates: Partial<HomepageSection>) => void;
  deleteSection: (id: string) => void;
  reorderSections: (orderedIds: string[]) => void;
  getActiveSections: () => HomepageSection[];

  addDiscount: (discount: Omit<Discount, "id" | "usageCount">) => void;
  updateDiscount: (id: string, updates: Partial<Discount>) => void;
  deleteDiscount: (id: string) => void;
  getActiveDiscounts: () => Discount[];
  applyDiscount: (code: string, orderValue: number) => number;

  addEvent: (event: Omit<SiteEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<SiteEvent>) => void;
  deleteEvent: (id: string) => void;
  getActiveEvent: () => SiteEvent | undefined;
  isEventActive: (id: string) => boolean;

  getOrders: () => Order[];
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  getOrderStats: () => OrderStats;

  getSettings: () => SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;

  resetToDefaults: () => void;
}

// ─── Seed Helpers ──────────────────────────────────────────────────────────────

function slugify(name: string, id: number): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${id}`;
}

function toAdminProduct(
  p: {
    id: number;
    name: string;
    price: number;
    originalPrice?: number;
    discount?: string;
    unit?: string;
    rating?: number;
    reviewCount?: number;
    image: string;
    badge?: string;
    slug?: string;
    description?: string;
    material?: string;
    width?: string;
    care?: string;
    images?: string[];
    colors?: { name: string; hex: string }[];
    category?: string;
    inStock?: boolean;
  },
  category: string,
  featured = false
): AdminProduct {
  const now = new Date().toISOString();
  return {
    id: p.id,
    slug: p.slug ?? slugify(p.name, p.id),
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    discount: p.discount,
    unit: p.unit,
    rating: p.rating,
    reviewCount: p.reviewCount,
    image: p.image,
    images: p.images ?? [
      p.image.replace("w=400&h=400", "w=800&h=800"),
      p.image.replace("w=400&h=400", "w=800&h=800") + "&sat=-20",
    ],
    badge: p.badge,
    description:
      p.description ??
      `${p.name} is a beautifully handcrafted acrylic piece made with exceptional attention to detail. Lightweight, hypoallergenic, and perfect for everyday wear or special occasions.`,
    material: p.material ?? "Premium Acrylic",
    width: p.width ?? "N/A",
    care:
      p.care ??
      "Wipe gently with a soft dry cloth. Avoid prolonged water exposure. Store in the pouch provided.",
    colors: p.colors ?? [
      { name: "Original", hex: "#B76E79" },
      { name: "Pearl White", hex: "#F5F0EB" },
    ],
    category: p.category ?? category,
    inStock: p.inStock ?? true,
    featured,
    createdAt: now,
    updatedAt: now,
  };
}

function buildSeedProducts(): AdminProduct[] {
  return allProducts.map((p) =>
    toAdminProduct(p, p.category ?? "earrings", p.featured ?? false)
  );
}

function buildSeedCollections(): AdminCollection[] {
  return [
    {
      slug: "statement-earrings",
      name: "Statement Earrings",
      description: "Bold, handcrafted acrylic earrings for every occasion",
      bannerGradient: "linear-gradient(135deg, #B76E79 0%, #D4A0A7 30%, #E8C4C8 100%)",
      productCategory: "statement-earrings",
      sortOrder: 1,
      isActive: true,
    },
    {
      slug: "new-arrivals",
      name: "New Arrivals",
      description: "Fresh handcrafted designs dropped weekly",
      bannerGradient: "linear-gradient(135deg, #E8A87C 0%, #D4637F 40%, #85CDCA 100%)",
      productCategory: "new-arrivals",
      sortOrder: 2,
      isActive: true,
    },
    {
      slug: "stud-earrings",
      name: "Stud Earrings",
      description: "Minimal and elegant everyday studs",
      bannerGradient: "linear-gradient(135deg, #F5F0EB 0%, #D4A0A7 100%)",
      productCategory: "stud-earrings",
      sortOrder: 3,
      isActive: true,
    },
    {
      slug: "hoop-earrings",
      name: "Hoop Earrings",
      description: "Lightweight acrylic hoops in every size",
      bannerGradient: "linear-gradient(135deg, #B76E79 0%, #9B5A65 50%, #7A3F4B 100%)",
      productCategory: "hoop-earrings",
      sortOrder: 4,
      isActive: true,
    },
    {
      slug: "drop-danglers",
      name: "Drop & Danglers",
      description: "Graceful drops and danglers for festive looks",
      bannerGradient: "linear-gradient(135deg, #EFEBE9 0%, #D7CCC8 100%)",
      productCategory: "drop-danglers",
      sortOrder: 5,
      isActive: true,
    },
    {
      slug: "personalized",
      name: "Personalized Jewelry",
      description: "Custom name and initial earrings made to order",
      bannerGradient: "linear-gradient(135deg, #FAFAF8 0%, #F0EDE8 100%)",
      productCategory: "personalized",
      sortOrder: 6,
      isActive: true,
    },
    {
      slug: "gift-sets",
      name: "Gift Sets",
      description: "Curated earring sets perfect for gifting",
      bannerGradient: "linear-gradient(135deg, #FFF8E1 0%, #FFE0B2 100%)",
      productCategory: "gift-sets",
      sortOrder: 7,
      isActive: true,
    },
    {
      slug: "festive-collection",
      name: "Festive Collection",
      description: "Handcrafted pieces made for celebrations",
      bannerGradient: "linear-gradient(135deg, #FCE4EC 0%, #F8BBD9 100%)",
      productCategory: "festive-collection",
      sortOrder: 8,
      isActive: true,
    },
  ];
}

function buildSeedHomepageSections(): HomepageSection[] {
  return [
    {
      id: "section-hero",
      type: "hero-banner",
      sortOrder: 1,
      isActive: true,
      config: {},
    },
    {
      id: "section-categories-nav",
      type: "category-bubbles",
      sortOrder: 2,
      isActive: true,
      config: { items: categoryBubbles },
    },
    {
      id: "section-bestsellers",
      type: "product-carousel",
      title: "Bestsellers",
      sortOrder: 3,
      isActive: true,
      config: { category: "statement-earrings", limit: 8, showSeeAll: true, seeAllCount: 47 },
    },
    {
      id: "section-shop-by-category",
      type: "category-cards",
      sortOrder: 4,
      isActive: true,
      config: { items: categoryCards },
    },
    {
      id: "section-promo",
      type: "promo-banner",
      sortOrder: 5,
      isActive: true,
      config: { variant: "personalized" },
    },
    {
      id: "section-new-arrivals",
      type: "product-carousel",
      title: "New Arrivals",
      sortOrder: 6,
      isActive: true,
      config: { category: "earrings", limit: 8, showSeeAll: true, seeAllCount: 10 },
    },
    {
      id: "section-trust",
      type: "trust-strip",
      sortOrder: 7,
      isActive: true,
      config: {},
    },
    {
      id: "section-instagram",
      type: "instagram",
      sortOrder: 8,
      isActive: true,
      config: {},
    },
  ];
}

function buildSeedDiscounts(): Discount[] {
  const now = new Date();
  const future = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
  return [
    {
      id: "disc-welcome10",
      name: "Welcome 10% Off",
      type: "percentage",
      value: 10,
      code: "WELCOME10",
      appliesTo: "all",
      minOrderValue: 500,
      startDate: now.toISOString(),
      endDate: future.toISOString(),
      isActive: true,
      usageCount: 47,
      usageLimit: 1000,
    },
    {
      id: "disc-flat50",
      name: "Flat 50% Off Sale",
      type: "percentage",
      value: 50,
      appliesTo: "category",
      targetIds: ["fabrics"],
      startDate: now.toISOString(),
      endDate: future.toISOString(),
      isActive: true,
      usageCount: 203,
    },
    {
      id: "disc-freeship",
      name: "Free Shipping Above 999",
      type: "free-shipping",
      value: 0,
      appliesTo: "all",
      minOrderValue: 999,
      startDate: now.toISOString(),
      endDate: future.toISOString(),
      isActive: true,
      usageCount: 512,
    },
  ];
}

function buildSeedEvent(): SiteEvent[] {
  const now = new Date();
  const future = new Date(now.getFullYear(), now.getMonth() + 2, now.getDate());
  return [
    {
      id: "event-summer-sale-2026",
      name: "Summer Sale 2026",
      type: "sale",
      startDate: now.toISOString(),
      endDate: future.toISOString(),
      isActive: false,
      announcementBar: "SUMMER SALE LIVE - Up to 50% off on handcrafted earrings!",
      bannerConfig: {
        title: "SUMMER SALE 2026",
        subtitle: "Up to 50% Off on Acrylic Aura Earrings",
        gradient: "linear-gradient(135deg, #F8B500 0%, #FF6F61 40%, #B76E79 100%)",
      },
      discountIds: ["disc-flat50", "disc-freeship"],
    },
  ];
}

const NAMES = [
  "Priya Sharma", "Ravi Kumar", "Anita Patel", "Suresh Mehta", "Kavita Singh",
  "Amit Joshi", "Pooja Gupta", "Deepak Verma", "Sunita Rao", "Vijay Nair",
  "Rekha Pillai", "Mohan Das", "Divya Iyer", "Sanjay Kapoor", "Meera Reddy",
];

const CITIES = [
  "Mumbai, Maharashtra", "Delhi, Delhi", "Bengaluru, Karnataka",
  "Chennai, Tamil Nadu", "Kolkata, West Bengal", "Hyderabad, Telangana",
  "Jaipur, Rajasthan", "Ahmedabad, Gujarat", "Pune, Maharashtra",
];

function buildSeedOrders(products: AdminProduct[]): Order[] {
  const statuses: Order["status"][] = [
    "delivered", "delivered", "delivered", "shipped", "shipped",
    "processing", "processing", "pending", "cancelled", "delivered",
    "shipped", "processing", "delivered", "pending", "delivered",
  ];

  return Array.from({ length: 15 }, (_, i) => {
    const product1 = products[i % products.length];
    const product2 = products[(i + 3) % products.length];
    const qty1 = (i % 3) + 1;
    const qty2 = (i % 2) + 1;
    const total = product1.price * qty1 + product2.price * qty2;

    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - (15 - i) * 2);

    return {
      id: `ORD-${String(1000 + i).padStart(4, "0")}`,
      customerName: NAMES[i],
      email: `${NAMES[i].toLowerCase().replace(" ", ".")}@gmail.com`,
      phone: `+91 ${9000000000 + i * 111111}`,
      items: [
        { productId: product1.id, name: product1.name, price: product1.price, quantity: qty1 },
        { productId: product2.id, name: product2.name, price: product2.price, quantity: qty2 },
      ],
      total,
      status: statuses[i],
      createdAt: createdDate.toISOString(),
      shippingAddress: `${100 + i * 7}, ${CITIES[i % CITIES.length]} - ${400000 + i * 100}`,
      paymentMethod: i % 3 === 0 ? "UPI" : i % 3 === 1 ? "Credit Card" : "Net Banking",
    };
  });
}

function buildSeedSettings(): SiteSettings {
  return {
    siteName: "Acrylic Aura",
    logo: "✦",
    announcementMessages: [
      "FREE SHIPPING ON ORDERS ABOVE ₹499",
      "HANDCRAFTED WITH LOVE IN INDIA ♡",
      "OVER 10,000+ HAPPY CUSTOMERS",
    ],
    freeShippingThreshold: 499,
    currency: "INR",
    socialLinks: [
      { platform: "Instagram", url: "https://instagram.com/acrylicaura" },
      { platform: "Facebook", url: "https://facebook.com/acrylicaura" },
      { platform: "Pinterest", url: "https://pinterest.com/acrylicaura" },
    ],
    footerLinks: [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "FAQs", href: "/faq" },
      { label: "Shipping Policy", href: "/shipping" },
      { label: "Return Policy", href: "/returns" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
    paymentMethods: ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cash on Delivery"],
    metaTitle: "Acrylic Aura : Handcrafted Acrylic Earrings from Surat, India",
    metaDescription:
      "Shop handcrafted acrylic earrings, hoops, studs and bridal jewelry at Acrylic Aura. Lightweight, vibrant & made with love in India. Free shipping above ₹499.",
  };
}

// ─── localStorage helpers ──────────────────────────────────────────────────────

const KEYS = {
  products: "aa_admin_products",
  collections: "aa_admin_collections",
  homepageSections: "aa_admin_homepage_sections",
  discounts: "aa_admin_discounts",
  events: "aa_admin_events",
  orders: "aa_admin_orders",
  settings: "aa_admin_settings",
  seeded: "aa_admin_seeded_v4",
} as const;

function persist<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable - fail silently
  }
}

function retrieve<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Context ───────────────────────────────────────────────────────────────────

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [homepageSections, setHomepageSections] = useState<HomepageSection[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [events, setEvents] = useState<SiteEvent[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(buildSeedSettings());

  const seedAll = useCallback(() => {
    const seedProducts = buildSeedProducts();
    const seedCollections = buildSeedCollections();
    const seedSections = buildSeedHomepageSections();
    const seedDiscounts = buildSeedDiscounts();
    const seedEvents = buildSeedEvent();
    const seedOrders = buildSeedOrders(seedProducts);
    const seedSettings = buildSeedSettings();

    setProducts(seedProducts);
    setCollections(seedCollections);
    setHomepageSections(seedSections);
    setDiscounts(seedDiscounts);
    setEvents(seedEvents);
    setOrders(seedOrders);
    setSettings(seedSettings);

    persist(KEYS.products, seedProducts);
    persist(KEYS.collections, seedCollections);
    persist(KEYS.homepageSections, seedSections);
    persist(KEYS.discounts, seedDiscounts);
    persist(KEYS.events, seedEvents);
    persist(KEYS.orders, seedOrders);
    persist(KEYS.settings, seedSettings);
    persist(KEYS.seeded, true);
  }, []);

  useEffect(() => {
    const alreadySeeded = retrieve<boolean>(KEYS.seeded);

    if (!alreadySeeded) {
      seedAll();
      return;
    }

    setProducts(retrieve<AdminProduct[]>(KEYS.products) ?? buildSeedProducts());
    setCollections(retrieve<AdminCollection[]>(KEYS.collections) ?? buildSeedCollections());
    setHomepageSections(
      retrieve<HomepageSection[]>(KEYS.homepageSections) ?? buildSeedHomepageSections()
    );
    setDiscounts(retrieve<Discount[]>(KEYS.discounts) ?? buildSeedDiscounts());
    setEvents(retrieve<SiteEvent[]>(KEYS.events) ?? buildSeedEvent());

    const storedProducts = retrieve<AdminProduct[]>(KEYS.products) ?? buildSeedProducts();
    setOrders(retrieve<Order[]>(KEYS.orders) ?? buildSeedOrders(storedProducts));
    setSettings(retrieve<SiteSettings>(KEYS.settings) ?? buildSeedSettings());
  }, [seedAll]);

  // ─── Products ───────────────────────────────────────────────────────────────

  const addProduct = useCallback(
    (product: Omit<AdminProduct, "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const newProduct: AdminProduct = { ...product, createdAt: now, updatedAt: now };
      setProducts((prev) => {
        const updated = [...prev, newProduct];
        persist(KEYS.products, updated);
        return updated;
      });
    },
    []
  );

  const updateProduct = useCallback((id: number, updates: Partial<AdminProduct>) => {
    setProducts((prev) => {
      const updated = prev.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      );
      persist(KEYS.products, updated);
      return updated;
    });
  }, []);

  const deleteProduct = useCallback((id: number) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      persist(KEYS.products, updated);
      return updated;
    });
  }, []);

  const getProduct = useCallback(
    (id: number) => products.find((p) => p.id === id),
    [products]
  );

  const getAllProducts = useCallback(() => products, [products]);

  const getProductsByCategory = useCallback(
    (category: string) => products.filter((p) => p.category === category),
    [products]
  );

  // ─── Collections ────────────────────────────────────────────────────────────

  const addCollection = useCallback((collection: AdminCollection) => {
    setCollections((prev) => {
      const updated = [...prev, collection];
      persist(KEYS.collections, updated);
      return updated;
    });
  }, []);

  const updateCollection = useCallback(
    (slug: string, updates: Partial<AdminCollection>) => {
      setCollections((prev) => {
        const updated = prev.map((c) => (c.slug === slug ? { ...c, ...updates } : c));
        persist(KEYS.collections, updated);
        return updated;
      });
    },
    []
  );

  const deleteCollection = useCallback((slug: string) => {
    setCollections((prev) => {
      const updated = prev.filter((c) => c.slug !== slug);
      persist(KEYS.collections, updated);
      return updated;
    });
  }, []);

  const reorderCollections = useCallback((orderedSlugs: string[]) => {
    setCollections((prev) => {
      const updated = orderedSlugs
        .map((slug, idx) => {
          const col = prev.find((c) => c.slug === slug);
          return col ? { ...col, sortOrder: idx + 1 } : null;
        })
        .filter((c): c is AdminCollection => c !== null);
      persist(KEYS.collections, updated);
      return updated;
    });
  }, []);

  // ─── Homepage Sections ───────────────────────────────────────────────────────

  const addSection = useCallback((section: Omit<HomepageSection, "id">) => {
    const newSection: HomepageSection = { ...section, id: generateId() };
    setHomepageSections((prev) => {
      const updated = [...prev, newSection];
      persist(KEYS.homepageSections, updated);
      return updated;
    });
  }, []);

  const updateSection = useCallback(
    (id: string, updates: Partial<HomepageSection>) => {
      setHomepageSections((prev) => {
        const updated = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));
        persist(KEYS.homepageSections, updated);
        return updated;
      });
    },
    []
  );

  const deleteSection = useCallback((id: string) => {
    setHomepageSections((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      persist(KEYS.homepageSections, updated);
      return updated;
    });
  }, []);

  const reorderSections = useCallback((orderedIds: string[]) => {
    setHomepageSections((prev) => {
      const updated = orderedIds
        .map((id, idx) => {
          const section = prev.find((s) => s.id === id);
          return section ? { ...section, sortOrder: idx + 1 } : null;
        })
        .filter((s): s is HomepageSection => s !== null);
      persist(KEYS.homepageSections, updated);
      return updated;
    });
  }, []);

  const getActiveSections = useCallback(
    () =>
      [...homepageSections]
        .filter((s) => s.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [homepageSections]
  );

  // ─── Discounts ───────────────────────────────────────────────────────────────

  const addDiscount = useCallback(
    (discount: Omit<Discount, "id" | "usageCount">) => {
      const newDiscount: Discount = { ...discount, id: generateId(), usageCount: 0 };
      setDiscounts((prev) => {
        const updated = [...prev, newDiscount];
        persist(KEYS.discounts, updated);
        return updated;
      });
    },
    []
  );

  const updateDiscount = useCallback(
    (id: string, updates: Partial<Discount>) => {
      setDiscounts((prev) => {
        const updated = prev.map((d) => (d.id === id ? { ...d, ...updates } : d));
        persist(KEYS.discounts, updated);
        return updated;
      });
    },
    []
  );

  const deleteDiscount = useCallback((id: string) => {
    setDiscounts((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      persist(KEYS.discounts, updated);
      return updated;
    });
  }, []);

  const getActiveDiscounts = useCallback(() => {
    const now = new Date();
    return discounts.filter(
      (d) => d.isActive && new Date(d.startDate) <= now && new Date(d.endDate) >= now
    );
  }, [discounts]);

  const applyDiscount = useCallback(
    (code: string, orderValue: number): number => {
      const discount = getActiveDiscounts().find(
        (d) => d.code?.toUpperCase() === code.toUpperCase()
      );
      if (!discount) return orderValue;
      if (discount.minOrderValue && orderValue < discount.minOrderValue) return orderValue;
      if (discount.type === "percentage") return orderValue * (1 - discount.value / 100);
      if (discount.type === "fixed") return Math.max(0, orderValue - discount.value);
      return orderValue;
    },
    [getActiveDiscounts]
  );

  // ─── Events ──────────────────────────────────────────────────────────────────

  const addEvent = useCallback((event: Omit<SiteEvent, "id">) => {
    const newEvent: SiteEvent = { ...event, id: generateId() };
    setEvents((prev) => {
      const updated = [...prev, newEvent];
      persist(KEYS.events, updated);
      return updated;
    });
  }, []);

  const updateEvent = useCallback(
    (id: string, updates: Partial<SiteEvent>) => {
      setEvents((prev) => {
        const updated = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
        persist(KEYS.events, updated);
        return updated;
      });
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      persist(KEYS.events, updated);
      return updated;
    });
  }, []);

  const getActiveEvent = useCallback((): SiteEvent | undefined => {
    const now = new Date();
    return events.find(
      (e) => e.isActive && new Date(e.startDate) <= now && new Date(e.endDate) >= now
    );
  }, [events]);

  const isEventActive = useCallback(
    (id: string): boolean => {
      const event = events.find((e) => e.id === id);
      if (!event) return false;
      const now = new Date();
      return event.isActive && new Date(event.startDate) <= now && new Date(event.endDate) >= now;
    },
    [events]
  );

  // ─── Orders ──────────────────────────────────────────────────────────────────

  const getOrders = useCallback(() => orders, [orders]);

  const updateOrderStatus = useCallback(
    (id: string, status: Order["status"]) => {
      setOrders((prev) => {
        const updated = prev.map((o) => (o.id === id ? { ...o, status } : o));
        persist(KEYS.orders, updated);
        return updated;
      });
    },
    []
  );

  const getOrderStats = useCallback((): OrderStats => {
    return {
      totalOrders: orders.length,
      totalRevenue: orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + o.total, 0),
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      shippedOrders: orders.filter((o) => o.status === "shipped").length,
      deliveredOrders: orders.filter((o) => o.status === "delivered").length,
      cancelledOrders: orders.filter((o) => o.status === "cancelled").length,
    };
  }, [orders]);

  // ─── Settings ────────────────────────────────────────────────────────────────

  const getSettings = useCallback(() => settings, [settings]);

  const updateSettings = useCallback((updates: Partial<SiteSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      persist(KEYS.settings, updated);
      return updated;
    });
  }, []);

  // ─── Reset ───────────────────────────────────────────────────────────────────

  const resetToDefaults = useCallback(() => {
    persist(KEYS.seeded, false);
    seedAll();
  }, [seedAll]);

  return (
    <AdminStoreContext.Provider
      value={{
        products,
        collections,
        homepageSections,
        discounts,
        events,
        orders,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        getProduct,
        getAllProducts,
        getProductsByCategory,
        addCollection,
        updateCollection,
        deleteCollection,
        reorderCollections,
        addSection,
        updateSection,
        deleteSection,
        reorderSections,
        getActiveSections,
        addDiscount,
        updateDiscount,
        deleteDiscount,
        getActiveDiscounts,
        applyDiscount,
        addEvent,
        updateEvent,
        deleteEvent,
        getActiveEvent,
        isEventActive,
        getOrders,
        updateOrderStatus,
        getOrderStats,
        getSettings,
        updateSettings,
        resetToDefaults,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used within AdminStoreProvider");
  }
  return ctx;
}
