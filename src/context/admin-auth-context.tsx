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

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "super-admin" | "editor";
  avatar?: string;
}

interface AdminAuthContextValue {
  isAuthenticated: boolean;
  adminUser: AdminUser | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

// ─── Credentials ──────────────────────────────────────────────────────────────

const ADMIN_CREDENTIALS = {
  email: "admin@acrylicaura.com",
  password: "admin123",
} as const;

const ADMIN_USER: AdminUser = {
  id: "admin-001",
  name: "Admin User",
  email: "admin@acrylicaura.com",
  role: "super-admin",
};

const SESSION_KEY = "aa_admin_session";

// ─── Context ───────────────────────────────────────────────────────────────────

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const session = JSON.parse(stored) as { user: AdminUser; expiresAt: string };
        if (new Date(session.expiresAt) > new Date()) {
          setAdminUser(session.user);
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      await new Promise((resolve) => setTimeout(resolve, 400));

      if (
        email.toLowerCase().trim() !== ADMIN_CREDENTIALS.email ||
        password !== ADMIN_CREDENTIALS.password
      ) {
        return { success: false, error: "Invalid email or password." };
      }

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      try {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ user: ADMIN_USER, expiresAt: expiresAt.toISOString() })
        );
      } catch {
        // Storage unavailable - session won't persist across reload
      }

      setAdminUser(ADMIN_USER);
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
    setAdminUser(null);
    setIsAuthenticated(false);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated, adminUser, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
