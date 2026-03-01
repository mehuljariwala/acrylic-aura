"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import type { CartItem } from "@/context/cart-context";
import { useUserAuth } from "@/context/user-auth-context";

const PAYMENT_METHODS = ["GPay", "COD", "PhonePe", "PayTM"];

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

function DrawerCartItem({ item, onRemove, onQuantityChange }: {
  item: CartItem;
  onRemove: () => void;
  onQuantityChange: (qty: number) => void;
}) {
  const { product, quantity, selectedColor } = item;
  const slug = (product as typeof product & { slug?: string }).slug ?? product.id;

  return (
    <div className="py-4 flex gap-3">
      <Link href={`/products/${slug}`} className="shrink-0">
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-1">
          <Link
            href={`/products/${slug}`}
            className="text-xs font-medium text-charcoal line-clamp-2 leading-snug hover:text-[#B76E79] transition-colors"
          >
            {product.name}
          </Link>
          <button
            onClick={onRemove}
            className="shrink-0 text-gray-300 hover:text-red-400 transition-colors ml-1"
            aria-label="Remove"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {selectedColor && (
          <p className="text-[11px] text-gray-400 mt-0.5">{selectedColor}</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border border-gray-200 rounded">
            <button
              onClick={() => onQuantityChange(quantity - 1)}
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-charcoal transition-colors"
              aria-label="Decrease"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 12h14" />
              </svg>
            </button>
            <span className="w-8 text-center text-xs font-medium text-charcoal">{quantity}</span>
            <button
              onClick={() => onQuantityChange(quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-charcoal transition-colors"
              aria-label="Increase"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
          <span className="text-sm font-semibold text-charcoal">
            ₹{(product.price * quantity).toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeFromCart, updateQuantity, cartCount, cartTotal, shippingFree, amountToFreeShipping } = useCart();
  const { isAuthenticated } = useUserAuth();
  const checkoutHref = isAuthenticated ? "/checkout" : "/account?redirect=/checkout";

  const FREE_SHIPPING_THRESHOLD = 499;
  const shippingCost = shippingFree ? 0 : 99;
  const progressPercent = Math.min((cartTotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 bg-black/40 z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-charcoal tracking-wide">Your Cart</h2>
            {cartCount > 0 && (
              <span className="text-xs bg-[#404040] text-white rounded-full w-5 h-5 flex items-center justify-center font-medium">
                {cartCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-gray-100 transition-colors text-gray-500 hover:text-charcoal"
            aria-label="Close cart"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-[#F5F0EB] shrink-0">
            {shippingFree ? (
              <p className="text-xs text-green-700 font-medium flex items-center gap-1.5">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Free shipping unlocked!
              </p>
            ) : (
              <>
                <p className="text-xs text-charcoal mb-1.5">
                  Add <span className="font-semibold text-[#B76E79]">₹{amountToFreeShipping.toLocaleString("en-IN")}</span> more for free shipping
                </p>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#B76E79] rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Cart content */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-6 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <h3 className="text-base font-medium text-charcoal mb-2">Your cart is empty</h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                Explore our beautiful earring collection
              </p>
              <button
                onClick={onClose}
                className="bg-[#404040] text-white px-8 py-2.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 px-5">
              {items.map((item) => (
                <DrawerCartItem
                  key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                  item={item}
                  onRemove={() => removeFromCart(item.product.id)}
                  onQuantityChange={(qty) => updateQuantity(item.product.id, qty)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-gray-100 px-5 py-4 bg-white">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-gray-500">Subtotal</span>
              <span className="text-base font-semibold text-charcoal">₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>
            {!shippingFree && (
              <p className="text-xs text-gray-400 mb-4">
                + ₹{shippingCost} shipping
              </p>
            )}
            {shippingFree && (
              <p className="text-xs text-green-600 mb-4">Free shipping applied</p>
            )}

            <Link
              href={checkoutHref}
              onClick={onClose}
              className="block w-full bg-[#404040] text-white text-center py-3.5 text-sm tracking-[0.2em] uppercase font-medium hover:bg-[#2a2a2a] transition-colors rounded mb-2"
            >
              Place Order
            </Link>
            {!isAuthenticated && (
              <p className="text-center text-[11px] text-gray-400 mb-2">
                You&apos;ll need to sign in to checkout
              </p>
            )}

            <Link
              href="/cart"
              onClick={onClose}
              className="block w-full border border-gray-200 text-charcoal text-center py-2.5 text-sm hover:border-[#404040] transition-colors rounded mb-4"
            >
              View Full Cart
            </Link>

            <div className="flex items-center justify-center gap-2 mb-3">
              {PAYMENT_METHODS.map((method) => (
                <div
                  key={method}
                  className="flex items-center justify-center px-2 py-1 border border-gray-200 rounded text-[10px] text-gray-500 bg-gray-50"
                >
                  {method}
                </div>
              ))}
            </div>

            <button
              onClick={onClose}
              className="block w-full text-center text-xs text-gray-400 hover:text-charcoal transition-colors underline-offset-2 hover:underline"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
