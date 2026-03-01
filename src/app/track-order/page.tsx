"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type TrackingStep = {
  label: string;
  description: string;
  date: string;
  status: "done" | "current" | "pending";
  trackingNumber?: string;
};

const MOCK_ORDER = {
  orderId: "AA-2025-84712",
  items: [
    { name: "Rose Gold Statement Hoop Earrings", qty: 2, price: 698, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=80&h=80&fit=crop" },
    { name: "Pastel Floral Drop Earrings", qty: 1, price: 449, image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=80&h=80&fit=crop" },
  ],
  shippingAddress: "Plot No. 1, Bhimrad, Surat, Gujarat – 395 007",
  payment: "GPay / UPI",
  total: 1147,
};

const MOCK_STEPS: TrackingStep[] = [
  {
    label: "Order Placed",
    description: "Your order has been received and confirmed.",
    date: "Feb 27, 2026 · 3:45 PM",
    status: "done",
  },
  {
    label: "Processing",
    description: "Our team is carefully packaging your earrings.",
    date: "Feb 27, 2026 · 6:00 PM",
    status: "done",
  },
  {
    label: "Shipped",
    description: "Your order has been handed over to the courier.",
    date: "Feb 28, 2026 · 10:30 AM",
    status: "done",
    trackingNumber: "BL4492917843IN",
  },
  {
    label: "Out for Delivery",
    description: "Your package is on its way to you today.",
    date: "Mar 1, 2026 · Expected by 7:00 PM",
    status: "current",
  },
  {
    label: "Delivered",
    description: "Package delivered to your address.",
    date: "Pending",
    status: "pending",
  },
];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [tracked, setTracked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ orderId?: string; email?: string }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!orderId.trim()) newErrors.orderId = "Order ID is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Enter a valid email";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((res) => setTimeout(res, 1400));
    setLoading(false);
    setTracked(true);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="border-b border-gray-100 py-10 px-4 bg-[#FDF5F3]">
          <div className="max-w-7xl mx-auto">
            <h1
              className="text-3xl lg:text-4xl font-light text-charcoal mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Track Your Order
            </h1>
            <p className="text-gray-500 text-sm">
              Enter your order ID and email address to get real-time shipping updates.
            </p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 py-10 lg:py-14">
          {/* Track form */}
          <div className="border border-gray-100 rounded-2xl p-6 lg:p-8 mb-10 shadow-sm">
            <h2
              className="text-base font-semibold text-charcoal mb-5"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Order Lookup
            </h2>
            <form onSubmit={handleTrack} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                    Order ID <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => {
                      setOrderId(e.target.value);
                      if (errors.orderId) setErrors((p) => ({ ...p, orderId: undefined }));
                    }}
                    placeholder="e.g. AA-2025-84712"
                    className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${
                      errors.orderId
                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                        : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                    }`}
                  />
                  {errors.orderId && <p className="text-xs text-red-500 mt-1">{errors.orderId}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="your@email.com"
                    className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${
                      errors.email
                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                        : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#404040] text-white py-3.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 rounded flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                    </svg>
                    Tracking...
                  </>
                ) : (
                  "Track Order"
                )}
              </button>
            </form>
          </div>

          {/* Tracking result */}
          {tracked && (
            <div className="space-y-8">
              {/* Order ID banner */}
              <div className="flex items-center justify-between bg-[#FDF5F3] rounded-xl px-5 py-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Order ID</p>
                  <p className="text-sm font-semibold text-charcoal">{MOCK_ORDER.orderId}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Status</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                    Out for Delivery
                  </span>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-base font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-display)" }}>
                  Shipping Timeline
                </h3>
                <div className="relative">
                  {MOCK_STEPS.map((step, idx) => (
                    <div key={step.label} className="flex gap-4 relative">
                      {/* Line */}
                      {idx < MOCK_STEPS.length - 1 && (
                        <div
                          className={`absolute left-[17px] top-8 w-0.5 h-full -translate-x-1/2 ${
                            step.status === "done" ? "bg-[#B76E79]" : "bg-gray-100"
                          }`}
                          style={{ height: "calc(100% - 8px)" }}
                        />
                      )}

                      {/* Icon */}
                      <div className="shrink-0 relative z-10">
                        {step.status === "done" && (
                          <div className="w-9 h-9 rounded-full bg-[#B76E79] flex items-center justify-center">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        )}
                        {step.status === "current" && (
                          <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center animate-pulse">
                            <div className="w-3 h-3 bg-white rounded-full" />
                          </div>
                        )}
                        {step.status === "pending" && (
                          <div className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center bg-white">
                            <div className="w-2.5 h-2.5 bg-gray-200 rounded-full" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className={`pb-7 ${step.status === "pending" ? "opacity-40" : ""}`}>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="text-sm font-semibold text-charcoal">{step.label}</h4>
                          {step.status === "current" && (
                            <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">{step.description}</p>
                        {step.trackingNumber && (
                          <p className="text-xs text-[#B76E79] mt-0.5 font-medium">
                            Tracking: {step.trackingNumber}
                          </p>
                        )}
                        <p className="text-[11px] text-gray-300 mt-1">{step.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order details */}
              <div className="border border-gray-100 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-charcoal mb-4" style={{ fontFamily: "var(--font-display)" }}>
                  Order Details
                </h3>
                <div className="space-y-3 mb-5 pb-5 border-b border-gray-100">
                  {MOCK_ORDER.items.map((item) => (
                    <div key={item.name} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-charcoal line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                      </div>
                      <span className="text-xs font-semibold text-charcoal shrink-0">
                        ₹{item.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping Address</span>
                    <span className="text-charcoal text-right max-w-[200px] text-xs leading-relaxed">{MOCK_ORDER.shippingAddress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Method</span>
                    <span className="text-charcoal text-xs">{MOCK_ORDER.payment}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t border-gray-100 pt-2 mt-2">
                    <span className="text-charcoal">Total</span>
                    <span className="text-charcoal">₹{MOCK_ORDER.total.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
