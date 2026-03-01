import type { Metadata } from "next";
import "./globals.css";
import { AdminStoreProvider } from "@/context/admin-store-context";
import { AdminAuthProvider } from "@/context/admin-auth-context";
import { CartProvider } from "@/context/cart-context";
import { UserAuthProvider } from "@/context/user-auth-context";
import { WishlistProvider } from "@/context/wishlist-context";
import { SearchProvider } from "@/context/search-context";

export const metadata: Metadata = {
  title: "Acrylic Aura | Handcrafted Acrylic Earrings & Jewelry",
  description: "Shop handcrafted acrylic earrings, statement pieces, personalized jewelry and more at Acrylic Aura. Free shipping above ₹499. Designed & made in India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <AdminStoreProvider>
          <AdminAuthProvider>
            <CartProvider>
              <UserAuthProvider>
                <WishlistProvider>
                  <SearchProvider>
                    {children}
                  </SearchProvider>
                </WishlistProvider>
              </UserAuthProvider>
            </CartProvider>
          </AdminAuthProvider>
        </AdminStoreProvider>
      </body>
    </html>
  );
}
