"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const SUBJECTS = [
  "Order Inquiry",
  "Shipping & Delivery",
  "Return & Exchange",
  "Product Information",
  "Wholesale Inquiry",
  "Feedback",
  "Other",
];

const BUSINESS_HOURS = [
  { day: "Monday – Friday", hours: "9:00 AM – 6:00 PM" },
  { day: "Saturday", hours: "10:00 AM – 4:00 PM" },
  { day: "Sunday", hours: "Closed" },
];

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function ContactPage() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!validateEmail(form.email)) newErrors.email = "Enter a valid email address";
    if (!form.subject) newErrors.subject = "Please select a subject";
    if (!form.message.trim()) newErrors.message = "Message is required";
    else if (form.message.trim().length < 20) newErrors.message = "Message must be at least 20 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
    await new Promise((res) => setTimeout(res, 1500));
    setLoading(false);
    setSuccess(true);
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Page header */}
        <section className="border-b border-gray-100 py-10 px-4 bg-[#FDF5F3]">
          <div className="max-w-7xl mx-auto">
            <h1
              className="text-3xl lg:text-4xl font-light text-charcoal mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Contact Us
            </h1>
            <p className="text-gray-500 text-sm">
              We&apos;re here to help. Reach out and we&apos;ll respond within 24 hours.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 py-10 lg:py-14">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Contact Form */}
            <div className="flex-1">
              {success ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-5">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-medium text-charcoal mb-2" style={{ fontFamily: "var(--font-display)" }}>
                    Message Sent!
                  </h2>
                  <p className="text-gray-500 text-sm mb-6 max-w-sm">
                    Thank you for contacting us. Our team will get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="text-sm text-[#B76E79] hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2
                    className="text-lg font-medium text-charcoal mb-6"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Send us a message
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
                        Full Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        className={`w-full border rounded py-3 px-4 text-sm text-charcoal placeholder-gray-300 focus:outline-none focus:ring-1 transition-colors ${
                          errors.name
                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                            : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                        }`}
                      />
                      {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
                        Email Address <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="your@email.com"
                        className={`w-full border rounded py-3 px-4 text-sm text-charcoal placeholder-gray-300 focus:outline-none focus:ring-1 transition-colors ${
                          errors.email
                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                            : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                        }`}
                      />
                      {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full border border-gray-200 rounded py-3 px-4 text-sm text-charcoal placeholder-gray-300 focus:outline-none focus:border-[#B76E79] focus:ring-1 focus:ring-[#B76E79]/20 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
                        Subject <span className="text-red-400">*</span>
                      </label>
                      <select
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        className={`w-full border rounded py-3 px-4 text-sm text-charcoal focus:outline-none focus:ring-1 transition-colors appearance-none bg-white ${
                          errors.subject
                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                            : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                        } ${!form.subject ? "text-gray-300" : ""}`}
                      >
                        <option value="" disabled>Select a subject</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
                      Message <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Describe your inquiry in detail..."
                      className={`w-full border rounded py-3 px-4 text-sm text-charcoal placeholder-gray-300 focus:outline-none focus:ring-1 transition-colors resize-none ${
                        errors.message
                          ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                          : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                      }`}
                    />
                    {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
                    <p className="text-xs text-gray-300 mt-1 text-right">{form.message.length} chars</p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#404040] text-white py-3.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 rounded"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                        </svg>
                        Sending...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Contact info sidebar */}
            <div className="lg:w-[320px] shrink-0 space-y-6">
              <h2
                className="text-lg font-medium text-charcoal"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Get in Touch
              </h2>

              <div className="space-y-5">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#FDF5F3] flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">Email</p>
                    <a href="mailto:hello@acrylicaura.com" className="text-sm text-charcoal hover:text-[#B76E79] transition-colors">
                      hello@acrylicaura.com
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#FDF5F3] flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.58 4.36 2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">Phone</p>
                    <a href="tel:+919265165431" className="text-sm text-charcoal hover:text-[#B76E79] transition-colors">
                      +91 92651 65431
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#FDF5F3] flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">Address</p>
                    <p className="text-sm text-charcoal leading-relaxed">
                      Plot No. 1, Brahman Fakiyu Opp.,<br />
                      Kamnath Mahadev Mandir, Bhimrad,<br />
                      Surat – 395007
                    </p>
                  </div>
                </div>
              </div>

              {/* Business hours */}
              <div className="border border-gray-100 rounded-xl p-5">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">Business Hours</p>
                <div className="space-y-2.5">
                  {BUSINESS_HOURS.map(({ day, hours }) => (
                    <div key={day} className="flex justify-between text-sm">
                      <span className="text-gray-600">{day}</span>
                      <span className={`font-medium ${hours === "Closed" ? "text-red-400" : "text-charcoal"}`}>
                        {hours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Map placeholder */}
              <div className="h-48 bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-2 border border-gray-100">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <p className="text-xs text-gray-400">Bhimrad, Surat</p>
                <p className="text-xs text-gray-300">Gujarat – 395007</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
