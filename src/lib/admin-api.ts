import type {
  AdminProduct,
  AdminCollection,
  HomepageSection,
  Discount,
  SiteEvent,
  Order,
  SiteSettings,
  OrderStats,
} from "@/context/admin-store-context";

// ─── Response Shape ────────────────────────────────────────────────────────────

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── Delay Simulation ─────────────────────────────────────────────────────────

function delay(min = 200, max = 500): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function wrap<T>(fn: () => T): Promise<ApiResponse<T>> {
  await delay();
  try {
    const data = fn();
    return { success: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred.";
    return { success: false, error: message };
  }
}

// ─── Store Reference ──────────────────────────────────────────────────────────

type StoreRef = {
  getProduct: (id: number) => AdminProduct | undefined;
  getAllProducts: () => AdminProduct[];
  getProductsByCategory: (category: string) => AdminProduct[];
  addProduct: (product: Omit<AdminProduct, "createdAt" | "updatedAt">) => void;
  updateProduct: (id: number, updates: Partial<AdminProduct>) => void;
  deleteProduct: (id: number) => void;

  collections: AdminCollection[];
  addCollection: (collection: AdminCollection) => void;
  updateCollection: (slug: string, updates: Partial<AdminCollection>) => void;
  deleteCollection: (slug: string) => void;
  reorderCollections: (orderedSlugs: string[]) => void;

  getActiveSections: () => HomepageSection[];
  addSection: (section: Omit<HomepageSection, "id">) => void;
  updateSection: (id: string, updates: Partial<HomepageSection>) => void;
  deleteSection: (id: string) => void;
  reorderSections: (orderedIds: string[]) => void;
  homepageSections: HomepageSection[];

  getActiveDiscounts: () => Discount[];
  applyDiscount: (code: string, orderValue: number) => number;
  addDiscount: (discount: Omit<Discount, "id" | "usageCount">) => void;
  updateDiscount: (id: string, updates: Partial<Discount>) => void;
  deleteDiscount: (id: string) => void;
  discounts: Discount[];

  getActiveEvent: () => SiteEvent | undefined;
  isEventActive: (id: string) => boolean;
  addEvent: (event: Omit<SiteEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<SiteEvent>) => void;
  deleteEvent: (id: string) => void;
  events: SiteEvent[];

  getOrders: () => Order[];
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  getOrderStats: () => OrderStats;

  getSettings: () => SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;

  resetToDefaults: () => void;
};

// ─── Factory ──────────────────────────────────────────────────────────────────

export function createAdminApi(store: StoreRef) {
  return {
    // Products
    products: {
      getAll: (): Promise<ApiResponse<AdminProduct[]>> =>
        wrap(() => store.getAllProducts()),

      getById: (id: number): Promise<ApiResponse<AdminProduct>> =>
        wrap(() => {
          const p = store.getProduct(id);
          if (!p) throw new Error(`Product ${id} not found.`);
          return p;
        }),

      getByCategory: (category: string): Promise<ApiResponse<AdminProduct[]>> =>
        wrap(() => store.getProductsByCategory(category)),

      create: (
        product: Omit<AdminProduct, "createdAt" | "updatedAt">
      ): Promise<ApiResponse<void>> =>
        wrap(() => store.addProduct(product)),

      update: (id: number, updates: Partial<AdminProduct>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateProduct(id, updates)),

      delete: (id: number): Promise<ApiResponse<void>> =>
        wrap(() => store.deleteProduct(id)),
    },

    // Collections
    collections: {
      getAll: (): Promise<ApiResponse<AdminCollection[]>> =>
        wrap(() => store.collections),

      create: (collection: AdminCollection): Promise<ApiResponse<void>> =>
        wrap(() => store.addCollection(collection)),

      update: (slug: string, updates: Partial<AdminCollection>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateCollection(slug, updates)),

      delete: (slug: string): Promise<ApiResponse<void>> =>
        wrap(() => store.deleteCollection(slug)),

      reorder: (orderedSlugs: string[]): Promise<ApiResponse<void>> =>
        wrap(() => store.reorderCollections(orderedSlugs)),
    },

    // Homepage
    homepage: {
      getSections: (): Promise<ApiResponse<HomepageSection[]>> =>
        wrap(() => store.homepageSections),

      getActiveSections: (): Promise<ApiResponse<HomepageSection[]>> =>
        wrap(() => store.getActiveSections()),

      addSection: (section: Omit<HomepageSection, "id">): Promise<ApiResponse<void>> =>
        wrap(() => store.addSection(section)),

      updateSection: (id: string, updates: Partial<HomepageSection>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateSection(id, updates)),

      deleteSection: (id: string): Promise<ApiResponse<void>> =>
        wrap(() => store.deleteSection(id)),

      reorderSections: (orderedIds: string[]): Promise<ApiResponse<void>> =>
        wrap(() => store.reorderSections(orderedIds)),
    },

    // Discounts
    discounts: {
      getAll: (): Promise<ApiResponse<Discount[]>> =>
        wrap(() => store.discounts),

      getActive: (): Promise<ApiResponse<Discount[]>> =>
        wrap(() => store.getActiveDiscounts()),

      apply: (code: string, orderValue: number): Promise<ApiResponse<number>> =>
        wrap(() => store.applyDiscount(code, orderValue)),

      create: (discount: Omit<Discount, "id" | "usageCount">): Promise<ApiResponse<void>> =>
        wrap(() => store.addDiscount(discount)),

      update: (id: string, updates: Partial<Discount>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateDiscount(id, updates)),

      delete: (id: string): Promise<ApiResponse<void>> =>
        wrap(() => store.deleteDiscount(id)),
    },

    // Events
    events: {
      getAll: (): Promise<ApiResponse<SiteEvent[]>> =>
        wrap(() => store.events),

      getActive: (): Promise<ApiResponse<SiteEvent | undefined>> =>
        wrap(() => store.getActiveEvent()),

      isActive: (id: string): Promise<ApiResponse<boolean>> =>
        wrap(() => store.isEventActive(id)),

      create: (event: Omit<SiteEvent, "id">): Promise<ApiResponse<void>> =>
        wrap(() => store.addEvent(event)),

      update: (id: string, updates: Partial<SiteEvent>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateEvent(id, updates)),

      delete: (id: string): Promise<ApiResponse<void>> =>
        wrap(() => store.deleteEvent(id)),
    },

    // Orders
    orders: {
      getAll: (): Promise<ApiResponse<Order[]>> =>
        wrap(() => store.getOrders()),

      updateStatus: (id: string, status: Order["status"]): Promise<ApiResponse<void>> =>
        wrap(() => store.updateOrderStatus(id, status)),

      getStats: (): Promise<ApiResponse<OrderStats>> =>
        wrap(() => store.getOrderStats()),
    },

    // Settings
    settings: {
      get: (): Promise<ApiResponse<SiteSettings>> =>
        wrap(() => store.getSettings()),

      update: (updates: Partial<SiteSettings>): Promise<ApiResponse<void>> =>
        wrap(() => store.updateSettings(updates)),
    },

    // Utilities
    resetToDefaults: (): Promise<ApiResponse<void>> =>
      wrap(() => store.resetToDefaults()),
  };
}

export type AdminApi = ReturnType<typeof createAdminApi>;
