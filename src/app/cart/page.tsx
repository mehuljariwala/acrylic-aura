"use client";
import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/cart-context";
import type { CartItem } from "@/context/cart-context";
import { useUserAuth } from "@/context/user-auth-context";

const PAYMENT_METHODS = ["GPay", "COD", "PhonePe", "PayTM", "VISA", "MasterCard"];

function QuantitySelector({
  value,
  onDecrease,
  onIncrease,
}: {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="flex items-center border border-gray-200 rounded w-fit">
      <button
        onClick={onDecrease}
        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-charcoal hover:bg-gray-50 transition-colors"
        aria-label="Decrease quantity"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M5 12h14" />
        </svg>
      </button>
      <span className="w-10 text-center text-[14px] font-medium text-charcoal">{value}</span>
      <button
        onClick={onIncrease}
        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-charcoal hover:bg-gray-50 transition-colors"
        aria-label="Increase quantity"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

function CartItemRow({ item, onRemove, onQuantityChange }: {
  item: CartItem;
  onRemove: () => void;
  onQuantityChange: (qty: number) => void;
}) {
  const { product, quantity, selectedColor } = item;
  const slug = (product as typeof product & { slug?: string }).slug ?? product.id;
  const linePrice = product.price * quantity;
  const lineOriginalPrice = product.originalPrice ? product.originalPrice * quantity : null;

  return (
    <div className="py-5 flex gap-4">
      <Link href={`/products/${slug}`} className="shrink-0">
        <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-lg overflow-hidden bg-gray-50">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/products/${slug}`}
              className="text-sm font-medium text-charcoal hover:text-[#B76E79] transition-colors line-clamp-2 leading-snug"
            >
              {product.name}
            </Link>
            {selectedColor && (
              <p className="text-xs text-gray-400 mt-1">Color: {selectedColor}</p>
            )}
            {product.unit && (
              <p className="text-xs text-gray-400">{product.unit}</p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-semibold text-charcoal">
              ₹{linePrice.toLocaleString("en-IN")}
            </p>
            {lineOriginalPrice && (
              <p className="text-xs text-gray-400 line-through">
                ₹{lineOriginalPrice.toLocaleString("en-IN")}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <QuantitySelector
            value={quantity}
            onDecrease={() => onQuantityChange(quantity - 1)}
            onIncrease={() => onQuantityChange(quantity + 1)}
          />
          <button
            onClick={onRemove}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            aria-label="Remove item"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, cartTotal, cartCount, clearCart, shippingFree, amountToFreeShipping } = useCart();
  const { isAuthenticated } = useUserAuth();
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);

  const checkoutHref = isAuthenticated ? "/checkout" : "/account?redirect=/checkout";

  const FREE_SHIPPING_THRESHOLD = 499;
  const shippingCost = shippingFree ? 0 : 99;
  const progressPercent = Math.min((cartTotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const handleApplyCoupon = () => {
    if (couponCode.trim()) setCouponApplied(true);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center py-20 px-4">
          <div className="text-center max-w-sm">
            <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2 className="text-2xl font-light text-charcoal mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Your cart is empty
            </h2>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Looks like you haven&apos;t added anything yet. Explore our beautiful earring collection.
            </p>
            <Link
              href="/"
              className="inline-block bg-[#404040] text-white px-8 py-3 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl lg:text-3xl font-light text-charcoal" style={{ fontFamily: "var(--font-display)" }}>
              Shopping Cart
              <span className="text-base font-normal text-gray-400 ml-3">({cartCount} items)</span>
            </h1>
            <button
              onClick={clearCart}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors tracking-wide underline-offset-2 hover:underline"
            >
              Clear Cart
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="flex-1 min-w-0">
              {/* Free shipping progress */}
              <div className="bg-[#F5F0EB] rounded-lg px-5 py-4 mb-6">
                {shippingFree ? (
                  <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    You&apos;ve unlocked free shipping!
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-charcoal mb-2">
                      Add <span className="font-semibold text-[#B76E79]">₹{amountToFreeShipping.toLocaleString("en-IN")}</span> more for free shipping
                    </p>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B76E79] rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Items list */}
              <div className="divide-y divide-gray-100 border-t border-gray-100">
                {items.map((item) => (
                  <CartItemRow
                    key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                    item={item}
                    onRemove={() => removeFromCart(item.product.id)}
                    onQuantityChange={(qty) => updateQuantity(item.product.id, qty)}
                  />
                ))}
              </div>

              {/* Coupon */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-sm font-medium text-charcoal mb-3">Have a coupon code?</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 border border-gray-200 rounded py-2.5 px-4 text-sm focus:outline-none focus:border-[#B76E79] focus:ring-1 focus:ring-[#B76E79]/20 transition-colors"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-5 py-2.5 border border-[#404040] text-[#404040] text-sm hover:bg-[#404040] hover:text-white transition-colors rounded"
                  >
                    Apply
                  </button>
                </div>
                {couponApplied && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Coupon applied successfully!
                  </p>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:w-[340px] shrink-0">
              <div className="border border-gray-200 rounded-xl p-6 sticky top-28">
                <h2 className="text-base font-semibold text-charcoal mb-5 pb-4 border-b border-gray-100">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartCount} items)</span>
                    <span className="font-medium text-charcoal">₹{cartTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    {shippingFree ? (
                      <span className="text-green-600 font-medium">Free</span>
                    ) : (
                      <span className="font-medium text-charcoal">₹{shippingCost}</span>
                    )}
                  </div>
                  {couponApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon discount</span>
                      <span className="font-medium">-₹0</span>
                    </div>
                  )}
                  <div className="flex justify-between text-charcoal font-semibold text-base pt-3 border-t border-gray-100">
                    <span>Total</span>
                    <span>₹{(cartTotal + shippingCost).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {!shippingFree && (
                  <p className="text-xs text-gray-400 mt-3">
                    Add ₹{amountToFreeShipping.toLocaleString("en-IN")} more for free shipping
                  </p>
                )}

                <Link
                  href={checkoutHref}
                  className="mt-6 block w-full bg-[#404040] text-white text-center py-3.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors rounded"
                >
                  Proceed to Checkout
                </Link>
                {!isAuthenticated && (
                  <p className="text-center text-[11px] text-gray-400 mt-2">
                    You&apos;ll need to sign in to checkout
                  </p>
                )}

                <Link
                  href="/"
                  className="mt-3 block w-full border border-gray-200 text-charcoal text-center py-3 text-sm hover:border-[#404040] transition-colors rounded"
                >
                  Continue Shopping
                </Link>

                {/* Payment badges */}
                <div className="mt-5 pt-5 border-t border-gray-100">
                  <p className="text-[11px] text-gray-400 text-center mb-3">We accept</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {PAYMENT_METHODS.map((method) => (
                      <div
                        key={method}
                        className="flex items-center justify-center px-2.5 py-1 border border-gray-200 rounded text-[10px] text-gray-500 bg-gray-50"
                      >
                        {method}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trust badge */}
                <div className="mt-4 flex items-center justify-center gap-1.5">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span className="text-[11px] text-gray-400">Guaranteed Safe &amp; Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
