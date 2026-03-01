"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SavedAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface OrderItem {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: "Processing" | "Confirmed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled";
  paymentMethod: string;
  shippingAddress: SavedAddress;
  razorpayPaymentId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: SavedAddress[];
  createdAt: string;
}

interface StoredUser {
  profile: UserProfile;
  passwordHash: string;
}

interface UserSession {
  email: string;
  expiresAt: string;
}

interface UserAuthContextValue {
  isAuthenticated: boolean;
  user: UserProfile | null;
  orders: Order[];
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserProfile, "name" | "phone">>) => void;
  addAddress: (address: Omit<SavedAddress, "id">) => void;
  updateAddress: (id: string, updates: Partial<SavedAddress>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  addOrder: (order: Omit<Order, "id" | "date">) => Order;
  getDefaultAddress: () => SavedAddress | undefined;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const USERS_KEY = "aa_users";
const SESSION_KEY = "aa_user_session";
const ORDERS_KEY = "aa_user_orders";

const SESSION_TTL_DAYS = 7;

// ─── Naive hash (demo only — not cryptographically secure) ────────────────────

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `aa_${Math.abs(hash).toString(16)}`;
}

// ─── ID generators ────────────────────────────────────────────────────────────

function generateUserId(): string {
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function generateAddressId(): string {
  return `addr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(10000 + Math.random() * 90000);
  return `AA-${year}-${suffix}`;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const DEMO_HOME_ADDRESS: SavedAddress = {
  id: "addr_demo_home",
  label: "Home",
  name: "Ananya Mehta",
  phone: "+91 92651 65431",
  line1: "Plot No. 1, Brahman Fakiyu Opp., Kamnath Mahadev Mandir, Bhimrad",
  city: "Surat",
  state: "Gujarat",
  pincode: "395007",
  isDefault: true,
};

const DEMO_PROFILE: UserProfile = {
  id: "usr_demo_001",
  name: "Ananya Mehta",
  email: "demo@acrylicaura.com",
  phone: "+91 92651 65431",
  addresses: [DEMO_HOME_ADDRESS],
  createdAt: "2025-11-15T08:30:00.000Z",
};

const DEMO_ORDERS: Order[] = [
  {
    id: "AA-2026-10482",
    date: "2026-02-18T11:20:00.000Z",
    items: [
      {
        productId: 3,
        name: "Pastel Floral Drop Earrings",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=80&h=80&fit=crop",
        price: 449,
        quantity: 1,
        selectedColor: "Blush Pink",
      },
      {
        productId: 7,
        name: "Statement Geometric Hoops",
        image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=80&h=80&fit=crop",
        price: 349,
        quantity: 2,
        selectedColor: "Terracotta",
      },
    ],
    subtotal: 1147,
    shipping: 0,
    discount: 100,
    total: 1047,
    status: "Delivered",
    paymentMethod: "Razorpay",
    shippingAddress: DEMO_HOME_ADDRESS,
    razorpayPaymentId: "pay_QxT8KdLmN34pRz",
  },
  {
    id: "AA-2026-23715",
    date: "2026-02-27T15:45:00.000Z",
    items: [
      {
        productId: 12,
        name: "Ocean Swirl Stud Earrings",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=80&h=80&fit=crop",
        price: 299,
        quantity: 1,
        selectedColor: "Teal Blue",
      },
    ],
    subtotal: 299,
    shipping: 99,
    discount: 0,
    total: 398,
    status: "Shipped",
    paymentMethod: "UPI",
    shippingAddress: DEMO_HOME_ADDRESS,
  },
  {
    id: "AA-2026-31940",
    date: "2026-03-01T09:10:00.000Z",
    items: [
      {
        productId: 5,
        name: "Tortoiseshell Oval Danglers",
        image: "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=80&h=80&fit=crop",
        price: 399,
        quantity: 1,
        selectedColor: "Amber Brown",
      },
      {
        productId: 9,
        name: "Personalized Name Earrings",
        image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=80&h=80&fit=crop",
        price: 549,
        quantity: 1,
        selectedColor: "Rose Gold",
      },
    ],
    subtotal: 948,
    shipping: 0,
    discount: 50,
    total: 898,
    status: "Processing",
    paymentMethod: "Cash on Delivery",
    shippingAddress: DEMO_HOME_ADDRESS,
  },
];

// ─── Storage helpers ──────────────────────────────────────────────────────────

function loadUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

function loadAllOrders(): Record<string, Order[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, Order[]>;
  } catch {
    return {};
  }
}

function saveAllOrders(allOrders: Record<string, Order[]>): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(allOrders));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

function loadOrdersForUser(email: string): Order[] {
  const all = loadAllOrders();
  return all[email] ?? [];
}

function saveOrdersForUser(email: string, orders: Order[]): void {
  const all = loadAllOrders();
  all[email] = orders;
  saveAllOrders(all);
}

function seedDemoDataIfAbsent(): void {
  const users = loadUsers();
  const alreadySeeded = users.some((u) => u.profile.email === DEMO_PROFILE.email);

  if (!alreadySeeded) {
    users.push({ profile: DEMO_PROFILE, passwordHash: hashPassword("demo123") });
    saveUsers(users);
  }

  const existingOrders = loadOrdersForUser(DEMO_PROFILE.email);
  if (existingOrders.length === 0) {
    saveOrdersForUser(DEMO_PROFILE.email, DEMO_ORDERS);
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const UserAuthContext = createContext<UserAuthContextValue | null>(null);

export function UserAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    seedDemoDataIfAbsent();

    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return;

      const session = JSON.parse(raw) as UserSession;
      if (new Date(session.expiresAt) <= new Date()) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }

      const users = loadUsers();
      const stored = users.find((u) => u.profile.email === session.email);
      if (!stored) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }

      setUser(stored.profile);
      setOrders(loadOrdersForUser(session.email));
      setIsAuthenticated(true);
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const users = loadUsers();
      const stored = users.find(
        (u) => u.profile.email === email.toLowerCase().trim()
      );

      if (!stored || stored.passwordHash !== hashPassword(password)) {
        return { success: false, error: "Invalid email or password." };
      }

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS);

      const session: UserSession = {
        email: stored.profile.email,
        expiresAt: expiresAt.toISOString(),
      };

      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // Session won't persist across reload
      }

      setUser(stored.profile);
      setOrders(loadOrdersForUser(stored.profile.email));
      setIsAuthenticated(true);
      return { success: true };
    },
    []
  );

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      phone: string;
      password: string;
    }): Promise<{ success: boolean; error?: string }> => {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const users = loadUsers();
      const normalizedEmail = data.email.toLowerCase().trim();

      if (users.some((u) => u.profile.email === normalizedEmail)) {
        return { success: false, error: "An account with this email already exists." };
      }

      const newProfile: UserProfile = {
        id: generateUserId(),
        name: data.name.trim(),
        email: normalizedEmail,
        phone: data.phone.trim(),
        addresses: [],
        createdAt: new Date().toISOString(),
      };

      const newStored: StoredUser = {
        profile: newProfile,
        passwordHash: hashPassword(data.password),
      };

      users.push(newStored);
      saveUsers(users);

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS);

      const session: UserSession = {
        email: normalizedEmail,
        expiresAt: expiresAt.toISOString(),
      };

      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // Session won't persist across reload
      }

      setUser(newProfile);
      setOrders([]);
      setIsAuthenticated(true);
      return { success: true };
    },
    []
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setUser(null);
    setOrders([]);
    setIsAuthenticated(false);
  }, []);

  const persistProfileUpdate = useCallback(
    (updatedProfile: UserProfile) => {
      const users = loadUsers();
      const updated = users.map((u) =>
        u.profile.email === updatedProfile.email
          ? { ...u, profile: updatedProfile }
          : u
      );
      saveUsers(updated);
      setUser(updatedProfile);
    },
    []
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserProfile, "name" | "phone">>) => {
      if (!user) return;
      const updatedProfile: UserProfile = { ...user, ...updates };
      persistProfileUpdate(updatedProfile);
    },
    [user, persistProfileUpdate]
  );

  const addAddress = useCallback(
    (address: Omit<SavedAddress, "id">) => {
      if (!user) return;

      const newAddress: SavedAddress = { ...address, id: generateAddressId() };

      const addresses = address.isDefault
        ? user.addresses.map((a) => ({ ...a, isDefault: false })).concat(newAddress)
        : [...user.addresses, newAddress];

      persistProfileUpdate({ ...user, addresses });
    },
    [user, persistProfileUpdate]
  );

  const updateAddress = useCallback(
    (id: string, updates: Partial<SavedAddress>) => {
      if (!user) return;

      const addresses = user.addresses.map((a) => {
        if (a.id !== id) {
          return updates.isDefault ? { ...a, isDefault: false } : a;
        }
        return { ...a, ...updates };
      });

      persistProfileUpdate({ ...user, addresses });
    },
    [user, persistProfileUpdate]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      if (!user) return;
      const addresses = user.addresses.filter((a) => a.id !== id);
      persistProfileUpdate({ ...user, addresses });
    },
    [user, persistProfileUpdate]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      if (!user) return;
      const addresses = user.addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }));
      persistProfileUpdate({ ...user, addresses });
    },
    [user, persistProfileUpdate]
  );

  const addOrder = useCallback(
    (orderData: Omit<Order, "id" | "date">): Order => {
      const newOrder: Order = {
        ...orderData,
        id: generateOrderId(),
        date: new Date().toISOString(),
      };

      if (user) {
        const updatedOrders = [newOrder, ...orders];
        saveOrdersForUser(user.email, updatedOrders);
        setOrders(updatedOrders);
      }

      return newOrder;
    },
    [user, orders]
  );

  const getDefaultAddress = useCallback((): SavedAddress | undefined => {
    if (!user) return undefined;
    return user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
  }, [user]);

  return (
    <UserAuthContext.Provider
      value={{
        isAuthenticated,
        user,
        orders,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        addOrder,
        getDefaultAddress,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth(): UserAuthContextValue {
  const ctx = useContext(UserAuthContext);
  if (!ctx) {
    throw new Error("useUserAuth must be used within UserAuthProvider");
  }
  return ctx;
}
