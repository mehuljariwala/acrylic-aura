"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import CartDrawer from "@/components/CartDrawer";
import SearchModal from "@/components/SearchModal";
import { useCart } from "@/context/cart-context";
import { useUserAuth } from "@/context/user-auth-context";

type NavItem = {
  label: string;
  href: string;
};

const navItems: NavItem[] = [
  { label: "Earrings & Studs", href: "/collections/earrings" },
  { label: "Hoops", href: "/collections/hoops" },
  { label: "Statement", href: "/collections/statement-earrings" },
  { label: "Personalized", href: "/collections/personalized" },
  { label: "Bridal", href: "/collections/bridal" },
  { label: "Sets", href: "/collections/sets" },
  { label: "Customer Reviews", href: "/reviews" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Help", href: "/contact" },
];

const announcements = [
  "FREE SHIPPING ON ORDERS ABOVE ₹499!",
  "HANDCRAFTED WITH LOVE IN INDIA ♡",
  "OVER 10,000+ HAPPY CUSTOMERS",
];

export default function Header() {
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useUserAuth();

  const firstName = user?.name?.split(" ")[0] ?? "";

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
        setIsVisible(true);
      }, 300);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const handlePrev = () => {
    setIsVisible(false);
    setTimeout(() => {
      setAnnouncementIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
      setIsVisible(true);
    }, 200);
  };

  const handleNext = () => {
    setIsVisible(false);
    setTimeout(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
      setIsVisible(true);
    }, 200);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          {/* Search */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-2 hover:opacity-70 transition-opacity"
            aria-label="Search"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-[#B76E79] text-2xl" style={{ fontFamily: "var(--font-display)" }}>✦</span>
            <span
              className="text-[#B76E79] tracking-[0.35em] text-lg font-light uppercase"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Acrylic Aura
            </span>
          </Link>

          {/* Icons */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onMouseEnter={() => setIsAccountDropdownOpen(true)}
                  onMouseLeave={() => setIsAccountDropdownOpen(false)}
                  onClick={() => setIsAccountDropdownOpen((prev) => !prev)}
                  aria-label="Account menu"
                  className="focus:outline-none"
                >
                  <Link
                    href="/account"
                    className="flex items-center justify-center rounded-full font-semibold text-white text-sm select-none"
                    style={{
                      width: 28,
                      height: 28,
                      background: "#D4A0A7",
                      fontSize: 13,
                      lineHeight: 1,
                    }}
                    aria-label={`Account: ${firstName}`}
                  >
                    {firstName.charAt(0).toUpperCase()}
                  </Link>
                </button>

                <div
                  onMouseEnter={() => setIsAccountDropdownOpen(true)}
                  onMouseLeave={() => setIsAccountDropdownOpen(false)}
                  className={`absolute right-0 top-full mt-2 w-44 bg-white rounded-lg shadow-lg border border-gray-100 z-50 transition-all duration-200 origin-top-right ${
                    isAccountDropdownOpen
                      ? "opacity-100 scale-100 pointer-events-auto"
                      : "opacity-0 scale-95 pointer-events-none"
                  }`}
                  style={{ transformOrigin: "top right" }}
                >
                  {/* Caret */}
                  <div className="absolute -top-1.5 right-3 w-3 h-3 bg-white border-l border-t border-gray-100 rotate-45" />

                  <div className="pt-3 pb-1 px-4">
                    <p className="text-xs font-semibold text-[#B76E79] truncate">Hi, {firstName}</p>
                  </div>

                  <div className="border-t border-gray-100 py-1">
                    <Link
                      href="/account"
                      className="block px-4 py-2 text-xs text-charcoal hover:bg-[#F5F0EB] transition-colors"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="block px-4 py-2 text-xs text-charcoal hover:bg-[#F5F0EB] transition-colors"
                    >
                      My Orders
                    </Link>
                  </div>

                  <div className="border-t border-gray-100 py-1">
                    <button
                      onClick={logout}
                      className="block w-full text-left px-4 py-2 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/account" className="p-2 hover:opacity-70 transition-opacity" aria-label="Account">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            )}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 hover:opacity-70 transition-opacity relative"
              aria-label="Cart"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#B76E79] text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 leading-none">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="border-b border-gray-100 overflow-x-auto scrollbar-hide">
          <div className="flex items-center justify-center gap-1 px-4 py-2.5 min-w-max mx-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 text-[13px] text-charcoal hover:text-charcoal-light whitespace-nowrap transition-colors tracking-wide"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Announcement Bar */}
        <div className="bg-black text-white relative">
          <div className="flex items-center justify-center py-2.5 px-12">
            <button
              onClick={handlePrev}
              className="absolute left-4 p-1 hover:opacity-70 transition-opacity"
              aria-label="Previous announcement"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <p
              className={`text-xs tracking-[0.15em] font-light text-center transition-all duration-300 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
              }`}
            >
              {announcements[announcementIndex]}
            </p>

            <button
              onClick={handleNext}
              className="absolute right-4 p-1 hover:opacity-70 transition-opacity"
              aria-label="Next announcement"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
