"use client";

import { useState } from "react";

type SettingsTab = "general" | "announcement" | "shipping" | "payments" | "social" | "footer";

interface FooterLink {
  id: string;
  label: string;
  url: string;
}

interface AnnouncementMessage {
  id: string;
  text: string;
}

interface SiteSettings {
  siteName: string;
  logoUrl: string;
  metaTitle: string;
  metaDescription: string;
  currency: string;
  announcementMessages: AnnouncementMessage[];
  freeShippingThreshold: number;
  paymentMethods: Record<string, boolean>;
  socialLinks: Record<string, string>;
  footerLinks: FooterLink[];
}

const INITIAL_SETTINGS: SiteSettings = {
  siteName: "Acrylic Aura",
  logoUrl: "",
  metaTitle: "Acrylic Aura - Handcrafted Acrylic Earrings from Surat",
  metaDescription: "Shop handcrafted acrylic earrings, hoops, studs and bridal sets at Acrylic Aura. Lightweight, vibrant and made with love in Surat, India.",
  currency: "INR",
  announcementMessages: [
    { id: "a1", text: "Free shipping on orders above ₹999" },
    { id: "a2", text: "Use code WELCOME10 for 10% off your first order" },
    { id: "a3", text: "New Arrivals every Friday - Stay tuned!" },
  ],
  freeShippingThreshold: 999,
  paymentMethods: {
    gpay: true,
    phonepe: true,
    cod: true,
    upi: true,
    creditcard: false,
    debitcard: false,
    netbanking: false,
  },
  socialLinks: {
    facebook: "https://facebook.com/acrylicaura",
    instagram: "https://instagram.com/acrylicaura",
    pinterest: "",
    youtube: "",
    twitter: "",
  },
  footerLinks: [
    { id: "f1", label: "About Us", url: "/about" },
    { id: "f2", label: "Contact", url: "/contact" },
    { id: "f3", label: "Shipping Policy", url: "/shipping" },
    { id: "f4", label: "Return Policy", url: "/returns" },
    { id: "f5", label: "Privacy Policy", url: "/privacy" },
  ],
};

const PAYMENT_OPTIONS = [
  { key: "gpay", label: "Google Pay", icon: "G" },
  { key: "phonepe", label: "PhonePe", icon: "P" },
  { key: "upi", label: "UPI", icon: "U" },
  { key: "cod", label: "Cash on Delivery", icon: "C" },
  { key: "creditcard", label: "Credit Card", icon: "CC" },
  { key: "debitcard", label: "Debit Card", icon: "DC" },
  { key: "netbanking", label: "Net Banking", icon: "NB" },
];

const SOCIAL_PLATFORMS = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage", color: "text-blue-600" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourhandle", color: "text-pink-600" },
  { key: "pinterest", label: "Pinterest", placeholder: "https://pinterest.com/yourprofile", color: "text-red-600" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/yourchannel", color: "text-red-500" },
  { key: "twitter", label: "Twitter / X", placeholder: "https://twitter.com/yourhandle", color: "text-gray-800" },
];

const TABS: { key: SettingsTab; label: string; icon: React.ReactNode }[] = [
  {
    key: "general",
    label: "General",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    key: "announcement",
    label: "Announcement Bar",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  {
    key: "shipping",
    label: "Shipping",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    ),
  },
  {
    key: "payments",
    label: "Payments",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    key: "social",
    label: "Social Media",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
      </svg>
    ),
  },
  {
    key: "footer",
    label: "Footer",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
      </svg>
    ),
  },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 ${
        checked ? "bg-[#D4A0A7]" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 mt-0.5 ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function SaveToast({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 p-4 bg-white border-l-4 border-green-500 rounded-xl shadow-lg animate-[slideIn_0.2s_ease-out]">
      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
      <div>
        <p className="text-sm font-semibold text-gray-900">Settings Saved</p>
        <p className="text-xs text-gray-500">Your changes have been applied</p>
      </div>
    </div>
  );
}

function AnnouncementBarPreview({ messages }: { messages: AnnouncementMessage[] }) {
  const [currentIdx, setCurrentIdx] = useState(0);

  if (messages.length === 0) {
    return (
      <div className="h-10 bg-gray-900 rounded-xl flex items-center justify-center">
        <p className="text-xs text-gray-500">No messages configured</p>
      </div>
    );
  }

  const msg = messages[currentIdx % messages.length];

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider px-3 py-1.5 bg-gray-50 border-b border-gray-100">
        Live Preview
      </p>
      <div className="bg-gray-900 h-10 flex items-center justify-center relative px-10">
        <button
          type="button"
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          className="absolute left-3 text-gray-400 hover:text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <p className="text-white text-xs font-medium">{msg.text}</p>
        <button
          type="button"
          onClick={() => setCurrentIdx((i) => Math.min(messages.length - 1, i + 1))}
          className="absolute right-3 text-gray-400 hover:text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <div className="flex items-center justify-center gap-1 py-2 bg-gray-50">
        {messages.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentIdx(i)}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIdx % messages.length ? "bg-[#D4A0A7]" : "bg-gray-300"}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleSave = () => {
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const updatePayment = (key: string, value: boolean) => {
    setSettings((prev) => ({
      ...prev,
      paymentMethods: { ...prev.paymentMethods, [key]: value },
    }));
  };

  const updateSocial = (key: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [key]: value },
    }));
  };

  const addAnnouncement = () => {
    const newMsg: AnnouncementMessage = { id: `a-${Date.now()}`, text: "" };
    setSettings((prev) => ({
      ...prev,
      announcementMessages: [...prev.announcementMessages, newMsg],
    }));
  };

  const updateAnnouncement = (id: string, text: string) => {
    setSettings((prev) => ({
      ...prev,
      announcementMessages: prev.announcementMessages.map((m) =>
        m.id === id ? { ...m, text } : m
      ),
    }));
  };

  const removeAnnouncement = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      announcementMessages: prev.announcementMessages.filter((m) => m.id !== id),
    }));
  };

  const addFooterLink = () => {
    const newLink: FooterLink = { id: `f-${Date.now()}`, label: "", url: "" };
    setSettings((prev) => ({ ...prev, footerLinks: [...prev.footerLinks, newLink] }));
  };

  const updateFooterLink = (id: string, field: "label" | "url", value: string) => {
    setSettings((prev) => ({
      ...prev,
      footerLinks: prev.footerLinks.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
    }));
  };

  const removeFooterLink = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      footerLinks: prev.footerLinks.filter((l) => l.id !== id),
    }));
  };

  const INPUT_CLASS =
    "w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 focus:border-[#D4A0A7] bg-white";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Configure your store preferences and content</p>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#D4A0A7] text-white rounded-xl text-sm font-medium hover:bg-[#c48a93] transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Save Settings
          </button>
        </div>

        <div className="flex gap-6">
          <div className="w-52 shrink-0">
            <nav className="bg-white rounded-xl shadow-sm border border-gray-100 p-2 sticky top-6">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                    activeTab === tab.key
                      ? "bg-[#D4A0A7]/10 text-[#D4A0A7]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <span className={activeTab === tab.key ? "text-[#D4A0A7]" : "text-gray-400"}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex-1">
            {activeTab === "general" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">General Settings</h2>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-medium text-gray-600">Site Name</label>
                    <input
                      value={settings.siteName}
                      onChange={(e) => setSettings((p) => ({ ...p, siteName: e.target.value }))}
                      className={`mt-1 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600">Currency</label>
                    <select
                      value={settings.currency}
                      onChange={(e) => setSettings((p) => ({ ...p, currency: e.target.value }))}
                      className={`mt-1 ${INPUT_CLASS}`}
                    >
                      <option value="INR">INR - Indian Rupee (₹)</option>
                      <option value="USD">USD - US Dollar ($)</option>
                      <option value="EUR">EUR - Euro (€)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600">Logo URL</label>
                  <input
                    value={settings.logoUrl}
                    onChange={(e) => setSettings((p) => ({ ...p, logoUrl: e.target.value }))}
                    placeholder="https://your-cdn.com/logo.png"
                    className={`mt-1 ${INPUT_CLASS}`}
                  />
                  {settings.logoUrl && (
                    <div className="mt-3 p-3 border border-gray-200 rounded-xl bg-gray-50 inline-block">
                      <img
                        src={settings.logoUrl}
                        alt="Logo preview"
                        className="h-12 object-contain"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    </div>
                  )}
                  {!settings.logoUrl && (
                    <div className="mt-3 p-4 border border-dashed border-gray-300 rounded-xl flex items-center justify-center h-16 bg-gray-50">
                      <p className="text-xs text-gray-400">Enter logo URL to preview</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600">Meta Title (SEO)</label>
                  <input
                    value={settings.metaTitle}
                    onChange={(e) => setSettings((p) => ({ ...p, metaTitle: e.target.value }))}
                    className={`mt-1 ${INPUT_CLASS}`}
                  />
                  <p className="text-xs text-gray-400 mt-1">{settings.metaTitle.length}/60 characters recommended</p>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600">Meta Description (SEO)</label>
                  <textarea
                    value={settings.metaDescription}
                    onChange={(e) => setSettings((p) => ({ ...p, metaDescription: e.target.value }))}
                    rows={3}
                    className={`mt-1 ${INPUT_CLASS}`}
                  />
                  <p className="text-xs text-gray-400 mt-1">{settings.metaDescription.length}/160 characters recommended</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Google Preview</p>
                  <div className="space-y-1">
                    <p className="text-blue-700 text-sm font-medium hover:underline cursor-pointer">
                      {settings.metaTitle || settings.siteName}
                    </p>
                    <p className="text-green-700 text-xs">acrylicaura.in</p>
                    <p className="text-gray-600 text-xs leading-relaxed">
                      {settings.metaDescription || "No description set"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "announcement" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">Announcement Bar</h2>

                <AnnouncementBarPreview messages={settings.announcementMessages} />

                <div className="space-y-2">
                  {settings.announcementMessages.map((msg, idx) => (
                    <div key={msg.id} className="flex items-center gap-3">
                      <div className="p-1.5 text-gray-300 cursor-grab">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <circle cx="9" cy="5" r="1.5" />
                          <circle cx="15" cy="5" r="1.5" />
                          <circle cx="9" cy="12" r="1.5" />
                          <circle cx="15" cy="12" r="1.5" />
                          <circle cx="9" cy="19" r="1.5" />
                          <circle cx="15" cy="19" r="1.5" />
                        </svg>
                      </div>
                      <span className="text-xs text-gray-400 w-5 shrink-0">{idx + 1}.</span>
                      <input
                        value={msg.text}
                        onChange={(e) => updateAnnouncement(msg.id, e.target.value)}
                        placeholder="Enter announcement message..."
                        className={`flex-1 ${INPUT_CLASS}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeAnnouncement(msg.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addAnnouncement}
                  className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#D4A0A7] hover:text-[#D4A0A7] transition-colors"
                >
                  + Add Message
                </button>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">Shipping Settings</h2>

                <div className="p-5 bg-gradient-to-r from-[#D4A0A7]/10 to-transparent border border-[#D4A0A7]/20 rounded-xl">
                  <label className="text-sm font-semibold text-gray-700">Free Shipping Threshold</label>
                  <p className="text-xs text-gray-400 mb-3">Orders above this amount get free shipping</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-gray-400">₹</span>
                    <input
                      type="number"
                      min={0}
                      value={settings.freeShippingThreshold}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, freeShippingThreshold: Number(e.target.value) }))
                      }
                      className="text-2xl font-bold text-gray-900 border-none outline-none bg-transparent w-32"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-3">Shipping Rates</p>
                  <table className="w-full border border-gray-200 rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase px-4 py-3">Zone</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase px-4 py-3">Standard</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase px-4 py-3">Express</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase px-4 py-3">Delivery Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { zone: "Metro Cities", standard: "₹49", express: "₹99", time: "2-4 days" },
                        { zone: "Rest of India", standard: "₹79", express: "₹149", time: "4-7 days" },
                        { zone: "Remote Areas", standard: "₹99", express: "₹199", time: "7-14 days" },
                        { zone: `Orders above ₹${settings.freeShippingThreshold}`, standard: "FREE", express: "₹79", time: "Same as zone" },
                      ].map((row, i) => (
                        <tr key={i} className={`border-b border-gray-100 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}>
                          <td className="px-4 py-3 text-sm font-medium text-gray-800">{row.zone}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 font-semibold">{row.standard}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{row.express}</td>
                          <td className="px-4 py-3 text-xs text-gray-400">{row.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-gray-400 mt-2">Shipping rates are indicative. Contact your logistics provider for exact rates.</p>
                </div>
              </div>
            )}

            {activeTab === "payments" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">Payment Methods</h2>
                <p className="text-sm text-gray-500">Enable the payment methods you want to accept from customers</p>

                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <div
                      key={opt.key}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 transition-colors ${
                        settings.paymentMethods[opt.key]
                          ? "border-[#D4A0A7] bg-[#D4A0A7]/5"
                          : "border-gray-100 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                            settings.paymentMethods[opt.key]
                              ? "bg-[#D4A0A7] text-white"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {opt.icon}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
                          <p className="text-xs text-gray-400">
                            {settings.paymentMethods[opt.key] ? "Enabled" : "Disabled"}
                          </p>
                        </div>
                      </div>
                      <Toggle
                        checked={settings.paymentMethods[opt.key]}
                        onChange={(v) => updatePayment(opt.key, v)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "social" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">Social Media Links</h2>

                <div className="space-y-4">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <div key={platform.key}>
                      <label className="flex items-center gap-2 text-xs font-medium text-gray-600 mb-1">
                        <span className={`font-bold ${platform.color}`}>{platform.label}</span>
                      </label>
                      <input
                        value={settings.socialLinks[platform.key] ?? ""}
                        onChange={(e) => updateSocial(platform.key, e.target.value)}
                        placeholder={platform.placeholder}
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Active Links Preview</p>
                  <div className="flex items-center gap-3">
                    {SOCIAL_PLATFORMS.filter((p) => settings.socialLinks[p.key]).map((platform) => (
                      <a
                        key={platform.key}
                        href={settings.socialLinks[platform.key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border border-current/20 bg-current/5 ${platform.color} hover:opacity-80`}
                      >
                        {platform.label}
                      </a>
                    ))}
                    {SOCIAL_PLATFORMS.filter((p) => settings.socialLinks[p.key]).length === 0 && (
                      <p className="text-xs text-gray-400">No social links configured</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "footer" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-4">Footer Links</h2>

                <div className="space-y-2">
                  {settings.footerLinks.map((link, idx) => (
                    <div key={link.id} className="flex items-center gap-3">
                      <div className="p-1.5 text-gray-300 cursor-grab shrink-0">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <circle cx="9" cy="5" r="1.5" />
                          <circle cx="15" cy="5" r="1.5" />
                          <circle cx="9" cy="12" r="1.5" />
                          <circle cx="15" cy="12" r="1.5" />
                          <circle cx="9" cy="19" r="1.5" />
                          <circle cx="15" cy="19" r="1.5" />
                        </svg>
                      </div>
                      <span className="text-xs text-gray-400 w-5 shrink-0">{idx + 1}.</span>
                      <input
                        value={link.label}
                        onChange={(e) => updateFooterLink(link.id, "label", e.target.value)}
                        placeholder="Link label"
                        className={`flex-1 ${INPUT_CLASS}`}
                      />
                      <input
                        value={link.url}
                        onChange={(e) => updateFooterLink(link.id, "url", e.target.value)}
                        placeholder="/url-path"
                        className={`flex-1 ${INPUT_CLASS}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeFooterLink(link.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addFooterLink}
                  className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#D4A0A7] hover:text-[#D4A0A7] transition-colors"
                >
                  + Add Footer Link
                </button>

                <div className="p-4 bg-gray-900 rounded-xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Footer Preview</p>
                  <div className="flex items-center gap-4 flex-wrap">
                    {settings.footerLinks.filter((l) => l.label && l.url).map((link) => (
                      <span key={link.id} className="text-xs text-gray-300 hover:text-white cursor-pointer">
                        {link.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <SaveToast show={showSavedToast} />
    </div>
  );
}
