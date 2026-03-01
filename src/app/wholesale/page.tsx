"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PRODUCT_INTERESTS = [
  "Statement Earrings",
  "Stud Earrings",
  "Hoop Earrings",
  "Drop & Dangler Earrings",
  "Personalized Jewelry",
  "Bridal & Wedding Sets",
  "Festive Collections",
  "Minimalist Jewelry",
  "Gift Sets",
  "Custom Acrylic Designs",
];

const ORDER_VALUES = [
  "₹5,000 – ₹15,000",
  "₹15,000 – ₹30,000",
  "₹30,000 – ₹75,000",
  "₹75,000 – ₹2,00,000",
  "₹2,00,000+",
];

const BENEFITS = [
  {
    title: "Bulk Pricing",
    desc: "Exclusive tiered pricing on large quantity orders, up to 40% off retail prices.",
    icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  },
  {
    title: "Priority Support",
    desc: "Dedicated account manager and priority support via WhatsApp & phone.",
    icon: "M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zm4-7v3M12 1v3M8 1v3",
  },
  {
    title: "Custom Designs",
    desc: "Custom shapes, colors, and laser-cut acrylic for your brand's unique identity.",
    icon: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  },
  {
    title: "Account Manager",
    desc: "A dedicated account manager to assist with every order from inquiry to delivery.",
    icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  },
];

type FormState = {
  businessName: string;
  contactPerson: string;
  email: string;
  phone: string;
  gst: string;
  orderValue: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

export default function WholesalePage() {
  const [form, setForm] = useState<FormState>({
    businessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    gst: "",
    orderValue: "",
    message: "",
  });
  const [interests, setInterests] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.businessName.trim()) e.businessName = "Business name is required";
    if (!form.contactPerson.trim()) e.contactPerson = "Contact person name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email format";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    if (!form.orderValue) e.orderValue = "Please select estimated order value";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((res) => setTimeout(res, 1600));
    setLoading(false);
    setSuccess(true);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page header */}
        <section className="border-b border-gray-100 py-12 px-4 bg-[#FDF5F3]">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-[#B76E79] text-sm font-medium tracking-widest uppercase mb-3">For Businesses</p>
            <h1
              className="text-3xl lg:text-4xl font-light text-charcoal mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Wholesale Inquiry 💡
            </h1>
            <p className="text-gray-500 text-sm max-w-xl mx-auto leading-relaxed">
              Partner with Acrylic Aura for bulk earring orders, exclusive pricing, and dedicated support.
              Trusted by 500+ boutiques and businesses across India.
            </p>
          </div>
        </section>

        {/* Benefits section */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2
            className="text-center text-xl font-light text-charcoal mb-8"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Why Partner With Us?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {BENEFITS.map(({ title, desc, icon }) => (
              <div
                key={title}
                className="flex flex-col items-center text-center p-6 border border-gray-100 rounded-xl hover:border-[#B76E79]/30 hover:shadow-sm transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-[#FDF5F3] flex items-center justify-center mb-4">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={icon} />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-charcoal mb-2">{title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Inquiry Form */}
          <div className="max-w-3xl mx-auto">
            {success ? (
              <div className="text-center py-16 border border-gray-100 rounded-2xl">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2
                  className="text-xl font-medium text-charcoal mb-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Inquiry Received!
                </h2>
                <p className="text-gray-500 text-sm mb-2 max-w-sm mx-auto">
                  Thank you for your interest in wholesale partnership. Our team will contact you within 24–48 business hours.
                </p>
                <p className="text-xs text-gray-300">A confirmation has been sent to {form.email}</p>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setForm({ businessName: "", contactPerson: "", email: "", phone: "", gst: "", orderValue: "", message: "" });
                    setInterests([]);
                  }}
                  className="mt-6 text-sm text-[#B76E79] hover:underline"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <div className="border border-gray-100 rounded-2xl p-6 lg:p-10 shadow-sm">
                <h2
                  className="text-xl font-medium text-charcoal mb-7"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Wholesale Inquiry Form
                </h2>

                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Business Name */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        Business Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        name="businessName"
                        value={form.businessName}
                        onChange={handleChange}
                        placeholder="Your company or shop name"
                        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${errors.businessName ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"}`}
                      />
                      {errors.businessName && <p className="text-xs text-red-500 mt-1">{errors.businessName}</p>}
                    </div>

                    {/* Contact Person */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        Contact Person <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        name="contactPerson"
                        value={form.contactPerson}
                        onChange={handleChange}
                        placeholder="Full name"
                        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${errors.contactPerson ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"}`}
                      />
                      {errors.contactPerson && <p className="text-xs text-red-500 mt-1">{errors.contactPerson}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        Business Email <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="business@example.com"
                        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${errors.email ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"}`}
                      />
                      {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        Phone Number <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${errors.phone ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"}`}
                      />
                      {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                    </div>

                    {/* GST */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        GST Number
                      </label>
                      <input
                        type="text"
                        name="gst"
                        value={form.gst}
                        onChange={handleChange}
                        placeholder="22AAAAA0000A1Z5"
                        className="w-full border border-gray-200 rounded py-3 px-4 text-sm focus:outline-none focus:border-[#B76E79] focus:ring-1 focus:ring-[#B76E79]/20 transition-colors"
                      />
                    </div>

                    {/* Order Value */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                        Monthly Order Value <span className="text-red-400">*</span>
                      </label>
                      <select
                        name="orderValue"
                        value={form.orderValue}
                        onChange={handleChange}
                        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors appearance-none bg-white ${errors.orderValue ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"} ${!form.orderValue ? "text-gray-300" : "text-charcoal"}`}
                      >
                        <option value="" disabled>Select estimated value</option>
                        {ORDER_VALUES.map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                      {errors.orderValue && <p className="text-xs text-red-500 mt-1">{errors.orderValue}</p>}
                    </div>
                  </div>

                  {/* Product Interests */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">
                      Product Interest (select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PRODUCT_INTERESTS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`px-3 py-1.5 text-xs border rounded-full transition-colors ${
                            interests.includes(item)
                              ? "bg-[#404040] text-white border-[#404040]"
                              : "border-gray-200 text-gray-600 hover:border-[#B76E79] hover:text-[#B76E79]"
                          }`}
                        >
                          {interests.includes(item) && (
                            <svg className="inline mr-1" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                      Additional Message
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Tell us about your business, specific requirements or any questions..."
                      className="w-full border border-gray-200 rounded py-3 px-4 text-sm focus:outline-none focus:border-[#B76E79] focus:ring-1 focus:ring-[#B76E79]/20 transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#404040] text-white py-4 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 rounded flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                        </svg>
                        Submitting...
                      </>
                    ) : (
                      "Submit Wholesale Inquiry"
                    )}
                  </button>

                  <p className="text-xs text-gray-300 text-center">
                    By submitting, you agree to our terms. We will contact you within 24–48 business hours.
                  </p>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
