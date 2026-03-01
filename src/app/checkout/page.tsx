"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/cart-context";
import type { CartItem } from "@/context/cart-context";
import {
  useUserAuth,
  type Order,
} from "@/context/user-auth-context";

// ─── Constants ────────────────────────────────────────────────────────────────

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

const UPI_SUFFIXES = ["@upi", "@paytm", "@ybl", "@oksbi", "@okaxis", "@ibl", "@okhdfcbank", "@apl"];

const BANKS = [
  { name: "SBI", abbr: "SBI", color: "#1E3A5F" },
  { name: "HDFC Bank", abbr: "HDFC", color: "#004C8F" },
  { name: "ICICI Bank", abbr: "ICICI", color: "#F26522" },
  { name: "Axis Bank", abbr: "AXIS", color: "#97144D" },
  { name: "Kotak Bank", abbr: "KOTAK", color: "#EE3424" },
  { name: "PNB", abbr: "PNB", color: "#1D4289" },
  { name: "Bank of Baroda", abbr: "BOB", color: "#F57C00" },
  { name: "Yes Bank", abbr: "YES", color: "#00A651" },
];

const WALLETS = [
  { name: "Paytm", color: "#00BAF2", bg: "#E8F8FF" },
  { name: "PhonePe", color: "#5F259F", bg: "#F3EEFF" },
  { name: "Amazon Pay", color: "#FF9900", bg: "#FFF5E6" },
  { name: "Mobikwik", color: "#0A3D91", bg: "#E7EEFF" },
];

const STANDARD_SHIPPING_COST = 99;
const EXPRESS_SHIPPING_COST = 199;
const COD_CHARGE = 49;

// ─── Types ────────────────────────────────────────────────────────────────────

type CheckoutStep = 1 | 2 | 3;
type ShippingMethod = "standard" | "express";
type PaymentMethod = "upi" | "card" | "netbanking" | "wallet" | "cod";

interface AddressFormData {
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

type AddressFormErrors = Partial<Record<keyof AddressFormData, string>>;

interface CardData {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

type CardErrors = Partial<Record<keyof CardData, string>>;

interface LoginFormData {
  email: string;
  password: string;
}

type LoginErrors = Partial<Record<keyof LoginFormData, string>>;

interface ConfettiDot {
  id: number;
  x: number;
  delay: number;
  size: number;
  color: string;
  duration: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  return digits;
}

function generatePaymentId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "pay_";
  for (let i = 0; i < 14; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}

function getEstimatedDelivery(method: ShippingMethod): string {
  const date = new Date();
  const days = method === "express" ? 2 : 5;
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

function generateConfettiDots(): ConfettiDot[] {
  const colors = ["#B76E79", "#D4A0A7", "#F5F0EB", "#404040", "#D4A0A7"];
  return Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 2,
    size: 4 + Math.random() * 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    duration: 3 + Math.random() * 4,
  }));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: CheckoutStep }) {
  const steps = [
    { num: 1, label: "Address" },
    { num: 2, label: "Payment" },
    { num: 3, label: "Confirmation" },
  ] as const;

  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((step, idx) => {
        const isCompleted = currentStep > step.num;
        const isActive = currentStep === step.num;

        return (
          <div key={step.num} className="flex items-center">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-500 ${
                  isCompleted
                    ? "bg-green-500 text-white shadow-lg shadow-green-200"
                    : isActive
                    ? "bg-[#B76E79] text-white shadow-lg shadow-[#B76E79]/30"
                    : "bg-white border-2 border-gray-200 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  step.num
                )}
              </div>
              <span
                className={`text-[11px] font-medium tracking-wide whitespace-nowrap transition-colors duration-300 ${
                  isActive ? "text-[#B76E79]" : isCompleted ? "text-green-600" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="relative mx-3 mb-5">
                <div className="w-16 sm:w-24 h-[2px] bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#B76E79] rounded-full transition-all duration-700 ease-out"
                    style={{ width: currentStep > step.num ? "100%" : "0%" }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OrderSummaryPanel({
  items,
  subtotal,
  shippingCost,
  discount,
  total,
  couponCode,
  couponApplied,
  couponError,
  onCouponChange,
  onCouponApply,
  isCollapsible,
}: {
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode: string;
  couponApplied: boolean;
  couponError: string;
  onCouponChange: (val: string) => void;
  onCouponApply: () => void;
  isCollapsible: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  const content = (
    <div>
      <div className="space-y-3.5 mb-5">
        {items.map((item) => (
          <div key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`} className="flex gap-3 items-start">
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
              <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-[#404040] line-clamp-2 leading-snug">{item.product.name}</p>
              {item.selectedColor && (
                <p className="text-[11px] text-gray-400 mt-0.5">Color: {item.selectedColor}</p>
              )}
              <p className="text-[11px] text-gray-400">Qty: {item.quantity}</p>
            </div>
            <p className="text-xs font-semibold text-[#404040] shrink-0">
              {formatINR(item.product.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-4 space-y-2.5 text-sm">
        <div className="flex justify-between text-gray-500">
          <span>Subtotal</span>
          <span className="font-medium text-[#404040]">{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Shipping</span>
          {shippingCost === 0 ? (
            <span className="text-green-600 font-medium">Free</span>
          ) : (
            <span className="font-medium text-[#404040]">{formatINR(shippingCost)}</span>
          )}
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span>
            <span className="font-medium">-{formatINR(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#404040] font-bold text-base pt-3 border-t border-gray-100">
          <span>Total</span>
          <span>{formatINR(total)}</span>
        </div>
      </div>

      <div className="mt-5 pt-5 border-t border-gray-100">
        <p className="text-xs font-medium text-[#404040] mb-2">Have a coupon?</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => onCouponChange(e.target.value.toUpperCase())}
            placeholder="COUPON CODE"
            className="flex-1 border border-gray-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#B76E79] focus:ring-1 focus:ring-[#B76E79]/20 uppercase tracking-wider transition-colors"
          />
          <button
            onClick={onCouponApply}
            disabled={!couponCode.trim()}
            className="px-4 py-2 text-xs border border-[#B76E79] text-[#B76E79] rounded-lg hover:bg-[#B76E79] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-medium"
          >
            Apply
          </button>
        </div>
        {couponApplied && (
          <p className="text-[11px] text-green-600 mt-1.5 flex items-center gap-1">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
            Coupon SAVE200 applied! ₹200 off.
          </p>
        )}
        {couponError && <p className="text-[11px] text-red-500 mt-1.5">{couponError}</p>}
      </div>

      <div className="mt-5 pt-5 border-t border-gray-100">
        <div className="flex items-center justify-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
          <span className="text-[11px] text-gray-400">100% Secure Checkout</span>
        </div>
      </div>
    </div>
  );

  if (isCollapsible) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <span className="text-sm font-semibold text-[#404040]">
            Order Summary ({items.length} items)
          </span>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#B76E79]">{formatINR(total)}</span>
            <svg
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </button>
        {expanded && (
          <div className="px-4 pb-4 border-t border-gray-100 pt-4 animate-fade-in">
            {content}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 sticky top-28">
      <h3 className="text-sm font-bold text-[#404040] mb-5 pb-4 border-b border-gray-100 uppercase tracking-wider">
        Order Summary
      </h3>
      {content}
    </div>
  );
}

function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  required,
  maxLength,
  inputMode,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "tel" | "email";
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        className={`w-full border rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 transition-all duration-200 ${
          error
            ? "border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50"
            : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/15 bg-white"
        }`}
      />
      {error && (
        <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></svg>
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const { items, cartTotal, shippingFree, clearCart } = useCart();
  const { isAuthenticated, user, login, addAddress, addOrder } = useUserAuth();

  // Step management
  const [currentStep, setCurrentStep] = useState<CheckoutStep>(1);
  const [stepAnimating, setStepAnimating] = useState(false);

  // Login form
  const [loginForm, setLoginForm] = useState<LoginFormData>({ email: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginApiError, setLoginApiError] = useState("");

  // Address
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState<AddressFormData>({
    name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "",
  });
  const [addressErrors, setAddressErrors] = useState<AddressFormErrors>({});
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");

  // Coupon
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const discount = couponApplied ? 200 : 0;

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("");
  const [upiSuffix, setUpiSuffix] = useState("@upi");
  const [upiError, setUpiError] = useState("");
  const [cardData, setCardData] = useState<CardData>({ number: "", expiry: "", cvv: "", name: "" });
  const [cardErrors, setCardErrors] = useState<CardErrors>({});
  const [selectedBank, setSelectedBank] = useState("");
  const [selectedWallet, setSelectedWallet] = useState("");
  const [codConfirmed, setCodConfirmed] = useState(false);
  const [codError, setCodError] = useState("");

  // Payment processing
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  // Confirmation
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [confettiDots] = useState<ConfettiDot[]>(generateConfettiDots);

  const summaryRef = useRef<HTMLDivElement>(null);

  // Shipping cost logic
  const shippingCost = (() => {
    if (shippingFree && shippingMethod === "standard") return 0;
    if (shippingMethod === "express") return EXPRESS_SHIPPING_COST;
    if (paymentMethod === "cod") return STANDARD_SHIPPING_COST + COD_CHARGE;
    return STANDARD_SHIPPING_COST;
  })();

  const orderTotal = cartTotal + shippingCost - discount;

  // Pre-select default address on login or when addresses change
  useEffect(() => {
    if (!user?.addresses?.length) return;
    if (selectedAddressId && user.addresses.some((a) => a.id === selectedAddressId)) return;
    const def = user.addresses.find((a) => a.isDefault) ?? user.addresses[user.addresses.length - 1];
    setSelectedAddressId(def.id);
  }, [user?.addresses, selectedAddressId]);

  const goToStep = useCallback((step: CheckoutStep) => {
    setStepAnimating(true);
    setTimeout(() => {
      setCurrentStep(step);
      setStepAnimating(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 200);
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────

  const validateLogin = (): boolean => {
    const errs: LoginErrors = {};
    if (!loginForm.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) errs.email = "Invalid email";
    if (!loginForm.password) errs.password = "Password is required";
    else if (loginForm.password.length < 6) errs.password = "At least 6 characters";
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setLoginLoading(true);
    setLoginApiError("");
    const result = await login(loginForm.email, loginForm.password);
    setLoginLoading(false);
    if (!result.success) {
      setLoginApiError(result.error ?? "Login failed. Please try again.");
    }
  };

  // ── Address ────────────────────────────────────────────────────────────────

  const validateAddress = (): boolean => {
    const errs: AddressFormErrors = {};
    if (!addressForm.name.trim()) errs.name = "Name is required";
    if (!addressForm.phone.trim()) errs.phone = "Phone is required";
    else if (!/^[6-9]\d{9}$/.test(addressForm.phone.replace(/\s/g, ""))) errs.phone = "Enter valid 10-digit mobile number";
    if (!addressForm.line1.trim()) errs.line1 = "Address is required";
    if (!addressForm.city.trim()) errs.city = "City is required";
    if (!addressForm.state) errs.state = "State is required";
    if (!addressForm.pincode.trim()) errs.pincode = "Pincode is required";
    else if (!/^\d{6}$/.test(addressForm.pincode)) errs.pincode = "Enter valid 6-digit pincode";
    setAddressErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveAddress = () => {
    if (!validateAddress()) return;
    const prevCount = user?.addresses?.length ?? 0;
    addAddress({
      label: "Home",
      name: addressForm.name,
      phone: addressForm.phone,
      line1: addressForm.line1,
      line2: addressForm.line2,
      city: addressForm.city,
      state: addressForm.state,
      pincode: addressForm.pincode,
      isDefault: prevCount === 0,
    });
    setShowAddressForm(false);
    setAddressForm({ name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" });
  };

  const handleProceedToPayment = () => {
    if (!selectedAddressId && !showAddressForm) {
      if (!user?.addresses?.length) {
        setShowAddressForm(true);
        return;
      }
    }
    if (!selectedAddressId) return;
    goToStep(2);
  };

  // ── Payment validation ─────────────────────────────────────────────────────

  const validatePayment = (): boolean => {
    if (paymentMethod === "upi") {
      const full = `${upiId}${upiSuffix}`;
      if (!upiId.trim()) { setUpiError("Please enter your UPI ID"); return false; }
      if (!/^[\w.+-]+@[\w]+$/.test(full)) { setUpiError("Invalid UPI ID format"); return false; }
      setUpiError("");
      return true;
    }
    if (paymentMethod === "card") {
      const errs: CardErrors = {};
      const rawNum = cardData.number.replace(/\s/g, "");
      if (!rawNum) errs.number = "Card number is required";
      else if (rawNum.length < 16) errs.number = "Enter complete 16-digit card number";
      if (!cardData.expiry) errs.expiry = "Expiry is required";
      else if (!/^\d{2}\s\/\s\d{2}$/.test(cardData.expiry)) errs.expiry = "Enter valid MM / YY";
      if (!cardData.cvv) errs.cvv = "CVV is required";
      else if (cardData.cvv.length < 3) errs.cvv = "Enter 3-digit CVV";
      if (!cardData.name.trim()) errs.name = "Cardholder name is required";
      setCardErrors(errs);
      return Object.keys(errs).length === 0;
    }
    if (paymentMethod === "netbanking") {
      if (!selectedBank) return false;
      return true;
    }
    if (paymentMethod === "wallet") {
      if (!selectedWallet) return false;
      return true;
    }
    if (paymentMethod === "cod") {
      if (!codConfirmed) { setCodError("Please confirm the COD charges to proceed"); return false; }
      setCodError("");
      return true;
    }
    return true;
  };

  // ── Place order ────────────────────────────────────────────────────────────

  const handlePay = async () => {
    if (!validatePayment()) return;

    setIsProcessing(true);
    setProcessingStep(0);

    await new Promise((r) => setTimeout(r, 600));
    setProcessingStep(1);
    await new Promise((r) => setTimeout(r, 700));
    setProcessingStep(2);
    await new Promise((r) => setTimeout(r, 700));

    const paymentId = paymentMethod === "cod" ? undefined : generatePaymentId();
    const selectedAddress = user?.addresses?.find((a) => a.id === selectedAddressId);

    if (!selectedAddress) {
      setIsProcessing(false);
      return;
    }

    const paymentLabel: Record<PaymentMethod, string> = {
      upi: `UPI (${upiId}${upiSuffix})`,
      card: "Credit/Debit Card",
      netbanking: `Net Banking (${selectedBank})`,
      wallet: `Wallet (${selectedWallet})`,
      cod: "Cash on Delivery",
    };

    const order = addOrder({
      items: items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.image,
        price: item.product.price,
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
      })),
      subtotal: cartTotal,
      shipping: shippingCost,
      discount,
      total: orderTotal,
      paymentMethod: paymentLabel[paymentMethod],
      shippingAddress: selectedAddress,
      razorpayPaymentId: paymentId,
      status: paymentMethod === "cod" ? "Confirmed" : "Processing",
    });

    clearCart();
    setPlacedOrder(order);
    setIsProcessing(false);
    goToStep(3);
  };

  // ── Coupon ─────────────────────────────────────────────────────────────────

  const handleCouponApply = () => {
    if (couponCode === "SAVE200") {
      setCouponApplied(true);
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code. Try SAVE200.");
      setCouponApplied(false);
    }
  };

  // ── Empty cart redirect ────────────────────────────────────────────────────

  if (items.length === 0 && currentStep !== 3) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="text-center max-w-sm">
            <div className="w-20 h-20 rounded-full bg-[#F5F0EB] flex items-center justify-center mx-auto mb-6">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2 className="text-2xl font-light text-[#404040] mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Your cart is empty
            </h2>
            <p className="text-gray-500 text-sm mb-8">Add items to your cart before checking out.</p>
            <Link
              href="/"
              className="inline-block bg-[#404040] text-white px-8 py-3 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors rounded-xl"
            >
              Continue Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Not authenticated ──────────────────────────────────────────────────────

  if (!isAuthenticated && currentStep === 1) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
        <Header />
        <main className="flex-1">
          <div className="max-w-5xl mx-auto px-4 py-10">
            <StepIndicator currentStep={1} />
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
              <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-[#F5F0EB] flex items-center justify-center">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-[#404040]" style={{ fontFamily: "var(--font-display)" }}>
                      Sign in to continue
                    </h2>
                    <p className="text-xs text-gray-400">Use demo@acrylicaura.in / demo123</p>
                  </div>
                </div>

                {loginApiError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round">
                      <circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" />
                    </svg>
                    <p className="text-xs text-red-600">{loginApiError}</p>
                  </div>
                )}

                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  <InputField
                    label="Email Address"
                    type="email"
                    value={loginForm.email}
                    onChange={(v) => { setLoginForm((p) => ({ ...p, email: v })); setLoginErrors((p) => ({ ...p, email: undefined })); }}
                    placeholder="your@email.com"
                    error={loginErrors.email}
                    required
                  />
                  <InputField
                    label="Password"
                    type="password"
                    value={loginForm.password}
                    onChange={(v) => { setLoginForm((p) => ({ ...p, password: v })); setLoginErrors((p) => ({ ...p, password: undefined })); }}
                    placeholder="Your password"
                    error={loginErrors.password}
                    required
                  />
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full bg-[#404040] text-white py-3.5 rounded-xl text-sm font-medium tracking-wider uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loginLoading ? (
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
                      </svg>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Sign In &amp; Continue
                      </>
                    )}
                  </button>
                  <p className="text-xs text-center text-gray-400">
                    Don&apos;t have an account?{" "}
                    <Link href={`/account`} className="text-[#B76E79] hover:underline font-medium">
                      Create one
                    </Link>
                  </p>
                </form>
              </div>

              <div>
                <OrderSummaryPanel
                  items={items}
                  subtotal={cartTotal}
                  shippingCost={shippingFree ? 0 : STANDARD_SHIPPING_COST}
                  discount={discount}
                  total={cartTotal + (shippingFree ? 0 : STANDARD_SHIPPING_COST) - discount}
                  couponCode={couponCode}
                  couponApplied={couponApplied}
                  couponError={couponError}
                  onCouponChange={setCouponCode}
                  onCouponApply={handleCouponApply}
                  isCollapsible={false}
                />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ─── Step 3: Confirmation ──────────────────────────────────────────────────

  if (currentStep === 3 && placedOrder) {
    const selectedAddr = placedOrder.shippingAddress;
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
        <Header />
        <main className="flex-1 relative overflow-hidden">

          {/* Confetti */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
            {confettiDots.map((dot) => (
              <div
                key={dot.id}
                className="absolute rounded-full animate-bounce opacity-60"
                style={{
                  left: `${dot.x}%`,
                  top: "-20px",
                  width: dot.size,
                  height: dot.size,
                  backgroundColor: dot.color,
                  animation: `confettiFall ${dot.duration}s ${dot.delay}s ease-in infinite`,
                }}
              />
            ))}
          </div>

          <div className="max-w-2xl mx-auto px-4 py-14 text-center">
            {/* Checkmark */}
            <div className="relative inline-flex items-center justify-center w-28 h-28 rounded-full bg-green-50 mb-8 mx-auto">
              <div
                className="w-24 h-24 rounded-full bg-green-500 flex items-center justify-center shadow-2xl shadow-green-200"
                style={{ animation: "successBounce 0.6s cubic-bezier(0.36, 0.07, 0.19, 0.97) both" }}
              >
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div className="absolute inset-0 rounded-full bg-green-400 opacity-20" style={{ animation: "pingOnce 1s 0.3s ease-out forwards" }} />
            </div>

            <h1
              className="text-3xl lg:text-4xl font-light text-[#404040] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Order Placed Successfully!
            </h1>
            <p className="text-gray-500 mb-3">Thank you for shopping with Acrylic Aura.</p>

            <div className="inline-flex items-center gap-2 bg-[#F5F0EB] rounded-full px-6 py-2.5 mb-10">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Order ID</span>
              <span className="text-sm font-bold text-[#B76E79]">{placedOrder.id}</span>
            </div>

            {/* Order details card */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm text-left overflow-hidden mb-6">
              <div className="bg-[#F5F0EB] px-6 py-4">
                <h2 className="text-sm font-bold text-[#404040] uppercase tracking-wider">Order Details</h2>
              </div>

              <div className="p-6 space-y-5">
                {/* Items */}
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Items Ordered</p>
                  <div className="space-y-3">
                    {placedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-center">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#404040] line-clamp-1">{item.name}</p>
                          <p className="text-[11px] text-gray-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-xs font-semibold text-[#404040]">{formatINR(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {/* Shipping */}
                  <div>
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Shipping To</p>
                    <p className="text-xs font-medium text-[#404040]">{selectedAddr.name}</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed mt-1">
                      {selectedAddr.line1}{selectedAddr.line2 ? `, ${selectedAddr.line2}` : ""}<br />
                      {selectedAddr.city}, {selectedAddr.state} – {selectedAddr.pincode}
                    </p>
                  </div>

                  {/* Payment */}
                  <div>
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Payment</p>
                    <p className="text-xs font-medium text-[#404040]">{placedOrder.paymentMethod}</p>
                    {placedOrder.razorpayPaymentId && (
                      <p className="text-[11px] text-gray-400 mt-1 font-mono">{placedOrder.razorpayPaymentId}</p>
                    )}
                  </div>

                  {/* Total */}
                  <div>
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Total Paid</p>
                    <p className="text-xl font-bold text-[#B76E79]">{formatINR(placedOrder.total)}</p>
                    {placedOrder.shipping === 0 && (
                      <p className="text-[11px] text-green-600 mt-0.5">Free shipping</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 flex items-center gap-2 bg-amber-50 -mx-6 -mb-6 px-6 py-4">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round">
                    <rect x="1" y="3" width="15" height="13" rx="2" />
                    <path d="M16 8h4l3 5v3h-7V8zM5.5 21a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM19.5 21a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                  </svg>
                  <p className="text-xs text-amber-700">
                    Estimated delivery by{" "}
                    <span className="font-semibold">{getEstimatedDelivery(shippingMethod)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 border border-[#404040] text-[#404040] rounded-xl text-sm font-medium hover:bg-[#404040] hover:text-white transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Continue Shopping
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#B76E79] text-white rounded-xl text-sm font-medium hover:bg-[#7a6347] transition-colors shadow-lg shadow-[#B76E79]/25"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Track Order
              </Link>
            </div>
          </div>
        </main>
        <Footer />

        <style>{`
          @keyframes successBounce {
            0%, 100% { transform: scale(1); }
            20% { transform: scale(0.9); }
            60% { transform: scale(1.08); }
            80% { transform: scale(0.97); }
          }
          @keyframes pingOnce {
            0% { transform: scale(1); opacity: 0.4; }
            70% { transform: scale(2.2); opacity: 0; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes confettiFall {
            0% { transform: translateY(-20px) rotate(0deg); opacity: 0.8; }
            100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
          }
        `}</style>
      </div>
    );
  }

  // ─── Step 1 & 2 Layout ─────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <StepIndicator currentStep={currentStep} />

          {/* Mobile Order Summary Accordion */}
          <div className="lg:hidden">
            <OrderSummaryPanel
              items={items}
              subtotal={cartTotal}
              shippingCost={shippingCost}
              discount={discount}
              total={orderTotal}
              couponCode={couponCode}
              couponApplied={couponApplied}
              couponError={couponError}
              onCouponChange={setCouponCode}
              onCouponApply={handleCouponApply}
              isCollapsible
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
            {/* Left panel */}
            <div
              className={`transition-all duration-300 ${stepAnimating ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"}`}
            >

              {/* ────────────────── STEP 1 ────────────────── */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  {/* Saved addresses */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-base font-semibold text-[#404040]" style={{ fontFamily: "var(--font-display)" }}>
                        Delivery Address
                      </h2>
                      {user?.addresses?.length ? (
                        <button
                          onClick={() => setShowAddressForm(!showAddressForm)}
                          className="text-xs text-[#B76E79] hover:text-[#7a6347] font-medium flex items-center gap-1 transition-colors"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                          Add New
                        </button>
                      ) : null}
                    </div>

                    <div className="p-6 space-y-4">
                      {user?.addresses?.map((addr) => (
                        <button
                          key={addr.id}
                          onClick={() => { setSelectedAddressId(addr.id); setShowAddressForm(false); }}
                          className={`w-full text-left border-2 rounded-xl p-4 transition-all duration-200 ${
                            selectedAddressId === addr.id
                              ? "border-[#B76E79] bg-[#F5F0EB]/50 shadow-sm"
                              : "border-gray-200 hover:border-[#B76E79]/40"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              selectedAddressId === addr.id ? "border-[#B76E79]" : "border-gray-300"
                            }`}>
                              {selectedAddressId === addr.id && (
                                <div className="w-2 h-2 rounded-full bg-[#B76E79]" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-[#404040]">{addr.name}</span>
                                {addr.isDefault && (
                                  <span className="text-[10px] bg-[#B76E79]/10 text-[#B76E79] px-2 py-0.5 rounded-full font-medium">Default</span>
                                )}
                                <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{addr.label}</span>
                              </div>
                              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}<br />
                                {addr.city}, {addr.state} – {addr.pincode}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">{addr.phone}</p>
                            </div>
                          </div>
                        </button>
                      ))}

                      {/* Add new address form */}
                      {(!user?.addresses?.length || showAddressForm) && (
                        <div className={`border-2 rounded-xl p-5 transition-all duration-300 ${showAddressForm ? "border-[#B76E79]" : "border-dashed border-gray-200"}`}>
                          {!showAddressForm && (
                            <button
                              onClick={() => setShowAddressForm(true)}
                              className="w-full flex flex-col items-center justify-center gap-2 py-4 text-gray-400 hover:text-[#B76E79] transition-colors"
                            >
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                                <path d="M12 5v14M5 12h14" />
                              </svg>
                              <span className="text-sm">Add New Address</span>
                            </button>
                          )}

                          {showAddressForm && (
                            <div className="space-y-4 animate-fade-in">
                              <h3 className="text-sm font-semibold text-[#404040] mb-4">New Delivery Address</h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField
                                  label="Full Name"
                                  value={addressForm.name}
                                  onChange={(v) => { setAddressForm((p) => ({ ...p, name: v })); setAddressErrors((p) => ({ ...p, name: undefined })); }}
                                  placeholder="Recipient's name"
                                  error={addressErrors.name}
                                  required
                                />
                                <InputField
                                  label="Mobile Number"
                                  type="tel"
                                  value={addressForm.phone}
                                  onChange={(v) => { setAddressForm((p) => ({ ...p, phone: v.replace(/\D/g, "").slice(0, 10) })); setAddressErrors((p) => ({ ...p, phone: undefined })); }}
                                  placeholder="10-digit mobile"
                                  error={addressErrors.phone}
                                  required
                                  inputMode="numeric"
                                />
                              </div>
                              <InputField
                                label="Address Line 1"
                                value={addressForm.line1}
                                onChange={(v) => { setAddressForm((p) => ({ ...p, line1: v })); setAddressErrors((p) => ({ ...p, line1: undefined })); }}
                                placeholder="House / Flat No., Building, Street"
                                error={addressErrors.line1}
                                required
                              />
                              <InputField
                                label="Address Line 2"
                                value={addressForm.line2}
                                onChange={(v) => setAddressForm((p) => ({ ...p, line2: v }))}
                                placeholder="Area, Locality, Landmark (optional)"
                              />
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <InputField
                                  label="City"
                                  value={addressForm.city}
                                  onChange={(v) => { setAddressForm((p) => ({ ...p, city: v })); setAddressErrors((p) => ({ ...p, city: undefined })); }}
                                  placeholder="City"
                                  error={addressErrors.city}
                                  required
                                />
                                <div>
                                  <label className="block text-[11px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                                    State <span className="text-red-400">*</span>
                                  </label>
                                  <select
                                    value={addressForm.state}
                                    onChange={(e) => { setAddressForm((p) => ({ ...p, state: e.target.value })); setAddressErrors((p) => ({ ...p, state: undefined })); }}
                                    className={`w-full border rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 transition-all duration-200 bg-white ${
                                      addressErrors.state
                                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                        : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/15"
                                    }`}
                                  >
                                    <option value="">Select State</option>
                                    {INDIAN_STATES.map((s) => (
                                      <option key={s} value={s}>{s}</option>
                                    ))}
                                  </select>
                                  {addressErrors.state && <p className="text-[11px] text-red-500 mt-1">{addressErrors.state}</p>}
                                </div>
                                <InputField
                                  label="Pincode"
                                  value={addressForm.pincode}
                                  onChange={(v) => { setAddressForm((p) => ({ ...p, pincode: v.replace(/\D/g, "").slice(0, 6) })); setAddressErrors((p) => ({ ...p, pincode: undefined })); }}
                                  placeholder="6-digit pincode"
                                  error={addressErrors.pincode}
                                  required
                                  inputMode="numeric"
                                  maxLength={6}
                                />
                              </div>
                              <div className="flex gap-3 pt-2">
                                <button
                                  onClick={handleSaveAddress}
                                  className="flex-1 bg-[#B76E79] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#7a6347] transition-colors"
                                >
                                  Save Address
                                </button>
                                {user?.addresses?.length ? (
                                  <button
                                    onClick={() => { setShowAddressForm(false); setAddressErrors({}); }}
                                    className="px-5 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm hover:border-gray-300 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Shipping method */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100">
                      <h2 className="text-base font-semibold text-[#404040]" style={{ fontFamily: "var(--font-display)" }}>
                        Shipping Method
                      </h2>
                    </div>
                    <div className="p-6 space-y-3">
                      {[
                        {
                          id: "standard" as ShippingMethod,
                          label: "Standard Delivery",
                          sub: "3–5 business days",
                          price: shippingFree ? "FREE" : `₹${STANDARD_SHIPPING_COST}`,
                          badge: shippingFree ? "free" : cartTotal > 1000 ? "popular" : undefined,
                        },
                        {
                          id: "express" as ShippingMethod,
                          label: "Express Delivery",
                          sub: "1–2 business days",
                          price: `₹${EXPRESS_SHIPPING_COST}`,
                          badge: undefined,
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setShippingMethod(opt.id)}
                          className={`w-full text-left border-2 rounded-xl p-4 transition-all duration-200 flex items-center gap-4 ${
                            shippingMethod === opt.id
                              ? "border-[#B76E79] bg-[#F5F0EB]/50"
                              : "border-gray-200 hover:border-[#B76E79]/40"
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            shippingMethod === opt.id ? "border-[#B76E79]" : "border-gray-300"
                          }`}>
                            {shippingMethod === opt.id && <div className="w-2 h-2 rounded-full bg-[#B76E79]" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-[#404040]">{opt.label}</span>
                              {opt.badge === "free" && (
                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">FREE</span>
                              )}
                              {opt.badge === "popular" && (
                                <span className="text-[10px] bg-[#B76E79]/10 text-[#B76E79] px-2 py-0.5 rounded-full font-semibold">Popular</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">{opt.sub}</p>
                          </div>
                          <span className={`text-sm font-bold ${opt.price === "FREE" ? "text-green-600" : "text-[#404040]"}`}>
                            {opt.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleProceedToPayment}
                    disabled={!selectedAddressId}
                    className="w-full bg-[#404040] text-white py-4 rounded-xl text-sm font-medium tracking-wider uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-black/10"
                  >
                    Proceed to Payment
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}

              {/* ────────────────── STEP 2 ────────────────── */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-base font-semibold text-[#404040]" style={{ fontFamily: "var(--font-display)" }}>
                        Payment Method
                      </h2>
                      <button
                        onClick={() => goToStep(1)}
                        className="text-xs text-[#B76E79] hover:underline flex items-center gap-1"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                        Back
                      </button>
                    </div>

                    {/* Payment method tabs */}
                    <div className="flex border-b border-gray-100 overflow-x-auto scrollbar-hide">
                      {(
                        [
                          { id: "upi" as PaymentMethod, label: "UPI", icon: "M12 2v20M2 12h20" },
                          { id: "card" as PaymentMethod, label: "Card", icon: "M2 7h20M2 12h20M4 17h16M1 5h22a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" },
                          { id: "netbanking" as PaymentMethod, label: "Net Banking", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" },
                          { id: "wallet" as PaymentMethod, label: "Wallets", icon: "M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5" },
                          { id: "cod" as PaymentMethod, label: "Cash on Delivery", icon: "M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m2 4h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2z" },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setPaymentMethod(tab.id)}
                          className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-4 text-[11px] font-medium transition-all border-b-2 min-w-[72px] ${
                            paymentMethod === tab.id
                              ? "border-[#B76E79] text-[#B76E79]"
                              : "border-transparent text-gray-400 hover:text-gray-600"
                          }`}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                            <path d={tab.icon} />
                          </svg>
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="p-6">
                      {/* UPI */}
                      {paymentMethod === "upi" && (
                        <div className="space-y-4 animate-fade-in">
                          <p className="text-xs text-gray-500">Enter your UPI ID to pay instantly</p>
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                              UPI ID <span className="text-red-400">*</span>
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={upiId}
                                onChange={(e) => { setUpiId(e.target.value.toLowerCase()); setUpiError(""); }}
                                placeholder="yourname"
                                className={`flex-1 border rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 transition-all ${
                                  upiError
                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                    : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/15"
                                }`}
                              />
                              <select
                                value={upiSuffix}
                                onChange={(e) => setUpiSuffix(e.target.value)}
                                className="border border-gray-200 rounded-xl py-3 px-3 text-sm focus:outline-none focus:border-[#B76E79] focus:ring-2 focus:ring-[#B76E79]/15 bg-white text-[#404040] font-medium"
                              >
                                {UPI_SUFFIXES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>
                            {upiError && <p className="text-[11px] text-red-500 mt-1.5">{upiError}</p>}
                          </div>
                          <div className="bg-blue-50 rounded-xl p-3.5 flex items-start gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" className="mt-0.5 shrink-0">
                              <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
                            </svg>
                            <p className="text-[11px] text-blue-600 leading-relaxed">
                              You will receive a payment request on your UPI app. Please approve within 10 minutes to confirm your order.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Card */}
                      {paymentMethod === "card" && (
                        <div className="space-y-4 animate-fade-in">
                          <InputField
                            label="Card Number"
                            value={cardData.number}
                            onChange={(v) => { setCardData((p) => ({ ...p, number: formatCardNumber(v) })); setCardErrors((p) => ({ ...p, number: undefined })); }}
                            placeholder="1234 5678 9012 3456"
                            error={cardErrors.number}
                            required
                            inputMode="numeric"
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <InputField
                              label="Expiry Date"
                              value={cardData.expiry}
                              onChange={(v) => { setCardData((p) => ({ ...p, expiry: formatExpiry(v) })); setCardErrors((p) => ({ ...p, expiry: undefined })); }}
                              placeholder="MM / YY"
                              error={cardErrors.expiry}
                              required
                              inputMode="numeric"
                            />
                            <InputField
                              label="CVV"
                              type="password"
                              value={cardData.cvv}
                              onChange={(v) => { setCardData((p) => ({ ...p, cvv: v.replace(/\D/g, "").slice(0, 4) })); setCardErrors((p) => ({ ...p, cvv: undefined })); }}
                              placeholder="•••"
                              error={cardErrors.cvv}
                              required
                              maxLength={4}
                              inputMode="numeric"
                            />
                          </div>
                          <InputField
                            label="Cardholder Name"
                            value={cardData.name}
                            onChange={(v) => { setCardData((p) => ({ ...p, name: v })); setCardErrors((p) => ({ ...p, name: undefined })); }}
                            placeholder="Name on card"
                            error={cardErrors.name}
                            required
                          />
                          <div className="flex items-center gap-2 pt-1">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round">
                              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                            <p className="text-[11px] text-gray-400">256-bit SSL encrypted. Your card details are safe.</p>
                          </div>
                        </div>
                      )}

                      {/* Net Banking */}
                      {paymentMethod === "netbanking" && (
                        <div className="space-y-4 animate-fade-in">
                          <p className="text-xs text-gray-500 mb-3">Choose your bank</p>
                          <div className="grid grid-cols-4 gap-3">
                            {BANKS.map((bank) => (
                              <button
                                key={bank.abbr}
                                onClick={() => setSelectedBank(bank.name)}
                                className={`border-2 rounded-xl p-3 flex flex-col items-center gap-2 transition-all duration-200 ${
                                  selectedBank === bank.name
                                    ? "border-[#B76E79] bg-[#F5F0EB]/50 shadow-sm"
                                    : "border-gray-200 hover:border-gray-300"
                                }`}
                              >
                                <div
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold"
                                  style={{ backgroundColor: bank.color }}
                                >
                                  {bank.abbr.slice(0, 3)}
                                </div>
                                <span className="text-[10px] text-gray-500 text-center leading-tight">{bank.name}</span>
                              </button>
                            ))}
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                              Other Banks
                            </label>
                            <select
                              value={selectedBank}
                              onChange={(e) => setSelectedBank(e.target.value)}
                              className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-[#B76E79] focus:ring-2 focus:ring-[#B76E79]/15 bg-white"
                            >
                              <option value="">Select a bank</option>
                              {["Canara Bank", "Union Bank", "IDBI Bank", "Federal Bank", "RBL Bank", "IndusInd Bank", "South Indian Bank"].map((b) => (
                                <option key={b} value={b}>{b}</option>
                              ))}
                            </select>
                          </div>
                          {!selectedBank && (
                            <p className="text-[11px] text-red-500">Please select your bank to continue</p>
                          )}
                        </div>
                      )}

                      {/* Wallets */}
                      {paymentMethod === "wallet" && (
                        <div className="space-y-3 animate-fade-in">
                          <p className="text-xs text-gray-500 mb-3">Select your preferred wallet</p>
                          <div className="grid grid-cols-2 gap-3">
                            {WALLETS.map((wallet) => (
                              <button
                                key={wallet.name}
                                onClick={() => setSelectedWallet(wallet.name)}
                                className={`border-2 rounded-xl p-4 flex items-center gap-3 transition-all duration-200 ${
                                  selectedWallet === wallet.name
                                    ? "border-[#B76E79] shadow-sm"
                                    : "border-gray-200 hover:border-gray-300"
                                }`}
                                style={selectedWallet === wallet.name ? { backgroundColor: `${wallet.bg}` } : {}}
                              >
                                <div
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                  style={{ backgroundColor: wallet.color }}
                                >
                                  {wallet.name.slice(0, 2)}
                                </div>
                                <span className="text-sm font-medium text-[#404040]">{wallet.name}</span>
                              </button>
                            ))}
                          </div>
                          {!selectedWallet && (
                            <p className="text-[11px] text-red-500">Please select a wallet to continue</p>
                          )}
                        </div>
                      )}

                      {/* COD */}
                      {paymentMethod === "cod" && (
                        <div className="space-y-4 animate-fade-in">
                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" className="shrink-0 mt-0.5">
                              <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
                            </svg>
                            <div>
                              <p className="text-sm font-semibold text-amber-800 mb-1">Cash on Delivery</p>
                              <p className="text-xs text-amber-700 leading-relaxed">
                                A COD handling charge of <strong>{formatINR(COD_CHARGE)}</strong> will be added to your order total.
                                Please keep exact change ready at the time of delivery.
                              </p>
                            </div>
                          </div>

                          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Order Amount</span>
                              <span className="font-medium">{formatINR(cartTotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Standard Shipping</span>
                              <span className="font-medium">{formatINR(STANDARD_SHIPPING_COST)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-amber-700">
                              <span>COD Charge</span>
                              <span className="font-medium">+{formatINR(COD_CHARGE)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold border-t border-gray-100 pt-3">
                              <span>Amount to Pay</span>
                              <span className="text-[#B76E79]">{formatINR(cartTotal + STANDARD_SHIPPING_COST + COD_CHARGE - discount)}</span>
                            </div>
                          </div>

                          <label className={`flex items-start gap-3 cursor-pointer border-2 rounded-xl p-4 transition-colors ${codConfirmed ? "border-[#B76E79] bg-[#F5F0EB]/40" : "border-gray-200"}`}>
                            <div
                              onClick={() => { setCodConfirmed(!codConfirmed); setCodError(""); }}
                              className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                codConfirmed ? "bg-[#B76E79]" : "border-2 border-gray-300"
                              }`}
                            >
                              {codConfirmed && (
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              I understand and agree to the COD charges. I will keep cash ready at the time of delivery.
                            </p>
                          </label>
                          {codError && <p className="text-[11px] text-red-500">{codError}</p>}
                        </div>
                      )}
                    </div>

                    {/* Trust badges */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-center gap-6 flex-wrap">
                      {[
                        { icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", label: "256-bit Encryption" },
                        { icon: "M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z", label: "100% Secure" },
                        { icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", label: "Easy Returns" },
                      ].map((badge) => (
                        <div key={badge.label} className="flex items-center gap-1.5">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round">
                            <path d={badge.icon} />
                          </svg>
                          <span className="text-[11px] text-gray-400">{badge.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pay button */}
                  <button
                    onClick={handlePay}
                    className="w-full bg-[#B76E79] text-white py-4 rounded-xl text-sm font-semibold tracking-wider flex items-center justify-center gap-2 hover:bg-[#7a6347] transition-colors shadow-xl shadow-[#B76E79]/30 active:scale-[0.99]"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    Pay {formatINR(orderTotal)}
                  </button>
                </div>
              )}
            </div>

            {/* Right: Order Summary (desktop) */}
            <div className="hidden lg:block" ref={summaryRef}>
              <OrderSummaryPanel
                items={items}
                subtotal={cartTotal}
                shippingCost={shippingCost}
                discount={discount}
                total={orderTotal}
                couponCode={couponCode}
                couponApplied={couponApplied}
                couponError={couponError}
                onCouponChange={setCouponCode}
                onCouponApply={handleCouponApply}
                isCollapsible={false}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Payment processing overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl p-10 max-w-sm w-full mx-4 text-center shadow-2xl">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-[#F5F0EB]" />
              <div className="absolute inset-0 rounded-full border-4 border-[#B76E79] border-t-transparent animate-spin" />
              <div className="absolute inset-3 rounded-full bg-[#F5F0EB] flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-[#404040] mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Processing Payment
            </h3>
            <p className="text-xs text-gray-400 mb-6">
              {processingStep === 0 && "Connecting to payment gateway..."}
              {processingStep === 1 && "Verifying payment details..."}
              {processingStep === 2 && "Confirming your order..."}
            </p>

            <div className="flex justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    processingStep >= i ? "bg-[#B76E79] scale-110" : "bg-gray-200"
                  }`}
                />
              ))}
            </div>

            <p className="text-[11px] text-gray-300 mt-6 flex items-center justify-center gap-1">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Secured by Razorpay
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
