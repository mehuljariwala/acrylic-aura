"use client";

import { useState } from "react";
import { Modal } from "@/components/admin/Modal";
import { Badge } from "@/components/admin/Badge";

type DiscountType = "percentage" | "fixed" | "bogo" | "free-shipping";
type AppliesTo = "all" | "category" | "products";
type FilterTab = "all" | "active" | "expired" | "upcoming";

interface Discount {
  id: string;
  name: string;
  code: string;
  type: DiscountType;
  value: number;
  appliesTo: AppliesTo;
  targetLabel?: string;
  minOrderValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageCount: number;
  usageLimit: number | null;
}

const MOCK_DISCOUNTS: Discount[] = [
  {
    id: "d1",
    name: "Summer Sale",
    code: "SUMMER20",
    type: "percentage",
    value: 20,
    appliesTo: "all",
    minOrderValue: 999,
    startDate: "2026-03-01",
    endDate: "2026-03-31",
    isActive: true,
    usageCount: 142,
    usageLimit: 500,
  },
  {
    id: "d2",
    name: "Flat ₹200 Off",
    code: "SAVE200",
    type: "fixed",
    value: 200,
    appliesTo: "all",
    minOrderValue: 1499,
    startDate: "2026-02-01",
    endDate: "2026-02-28",
    isActive: false,
    usageCount: 89,
    usageLimit: null,
  },
  {
    id: "d3",
    name: "Free Shipping Weekend",
    code: "FREESHIP",
    type: "free-shipping",
    value: 0,
    appliesTo: "all",
    minOrderValue: 799,
    startDate: "2026-04-05",
    endDate: "2026-04-06",
    isActive: false,
    usageCount: 0,
    usageLimit: null,
  },
  {
    id: "d4",
    name: "Saree BOGO",
    code: "BOGO50",
    type: "bogo",
    value: 50,
    appliesTo: "category",
    targetLabel: "Sarees",
    minOrderValue: 0,
    startDate: "2026-03-15",
    endDate: "2026-03-20",
    isActive: true,
    usageCount: 34,
    usageLimit: 100,
  },
];

const TYPE_LABELS: Record<DiscountType, string> = {
  percentage: "% Off",
  fixed: "Fixed Amount",
  bogo: "Buy One Get One",
  "free-shipping": "Free Shipping",
};

const TYPE_BADGE_VARIANT: Record<DiscountType, "info" | "success" | "purple" | "warning"> = {
  percentage: "info",
  fixed: "success",
  bogo: "purple",
  "free-shipping": "warning",
};

function formatValue(type: DiscountType, value: number): string {
  if (type === "percentage") return `${value}% off`;
  if (type === "fixed") return `₹${value} off`;
  if (type === "bogo") return `Buy 1 Get ${value}% off`;
  return "Free Shipping";
}

function getStatus(discount: Discount): "active" | "expired" | "upcoming" {
  const now = new Date().toISOString().slice(0, 10);
  if (!discount.isActive || discount.endDate < now) return "expired";
  if (discount.startDate > now) return "upcoming";
  return "active";
}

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

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function DiscountPreview({ form }: { form: Partial<Discount> }) {
  if (!form.name) return null;

  let preview = "";
  if (form.type === "percentage") {
    preview = `${form.value ?? 0}% off on ${form.appliesTo === "category" ? form.targetLabel ?? "selected category" : "all products"}`;
  } else if (form.type === "fixed") {
    preview = `Save ₹${form.value ?? 0} on orders above ₹${form.minOrderValue ?? 0}`;
  } else if (form.type === "bogo") {
    preview = `Buy one, get ${form.value ?? 50}% off on second item`;
  } else {
    preview = `Free shipping on orders above ₹${form.minOrderValue ?? 0}`;
  }

  return (
    <div className="mt-4 p-4 bg-gradient-to-r from-[#D4A0A7]/10 to-[#8B5CF6]/10 border border-[#D4A0A7]/30 rounded-xl">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Live Preview</p>
      <p className="text-sm font-bold text-gray-800">{form.name}</p>
      <p className="text-sm text-gray-600">{preview}</p>
      {form.code && (
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-dashed border-[#D4A0A7] rounded-lg">
          <svg className="w-3.5 h-3.5 text-[#D4A0A7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <code className="text-xs font-bold text-[#D4A0A7] tracking-widest">{form.code}</code>
        </div>
      )}
    </div>
  );
}

const EMPTY_FORM: Partial<Discount> = {
  name: "",
  code: "",
  type: "percentage",
  value: 10,
  appliesTo: "all",
  targetLabel: "",
  minOrderValue: 0,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: "",
  isActive: true,
  usageLimit: null,
};

const CATEGORIES = ["Sarees", "Fabrics", "Blouses", "Lehengas", "Kurtas", "Dupattas"];

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>(MOCK_DISCOUNTS);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Discount>>(EMPTY_FORM);

  const filtered = discounts.filter((d) => {
    if (filter === "all") return true;
    return getStatus(d) === filter;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEdit = (d: Discount) => {
    setEditingId(d.id);
    setForm({ ...d });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.code) return;
    if (editingId) {
      setDiscounts((prev) =>
        prev.map((d) => (d.id === editingId ? { ...d, ...(form as Discount) } : d))
      );
    } else {
      const newDiscount: Discount = {
        id: `d-${Date.now()}`,
        name: form.name!,
        code: form.code!,
        type: form.type ?? "percentage",
        value: form.value ?? 0,
        appliesTo: form.appliesTo ?? "all",
        targetLabel: form.targetLabel,
        minOrderValue: form.minOrderValue ?? 0,
        startDate: form.startDate ?? "",
        endDate: form.endDate ?? "",
        isActive: form.isActive ?? true,
        usageCount: 0,
        usageLimit: form.usageLimit ?? null,
      };
      setDiscounts((prev) => [newDiscount, ...prev]);
    }
    setModalOpen(false);
  };

  const deleteDiscount = (id: string) => {
    setDiscounts((prev) => prev.filter((d) => d.id !== id));
  };

  const TABS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "upcoming", label: "Upcoming" },
    { key: "expired", label: "Expired" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Discounts & Offers</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage coupon codes, promotions, and special offers</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#D4A0A7] text-white rounded-xl text-sm font-medium hover:bg-[#c48a93] transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Discount
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-1 p-4 border-b border-gray-100">
          {TABS.map((tab) => {
            const count = discounts.filter((d) => tab.key === "all" ? true : getStatus(d) === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === tab.key
                    ? "bg-[#D4A0A7]/10 text-[#D4A0A7]"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {tab.label}
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    filter === tab.key ? "bg-[#D4A0A7]/20 text-[#D4A0A7]" : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {["Name", "Code", "Type", "Value", "Applies To", "Dates", "Status", "Usage", ""].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((discount, idx) => {
              const status = getStatus(discount);
              const isExpanded = expandedId === discount.id;

              return (
                <>
                  <tr
                    key={discount.id}
                    className={`border-b border-gray-50 cursor-pointer transition-colors ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    } hover:bg-[#D4A0A7]/5`}
                    onClick={() => setExpandedId(isExpanded ? null : discount.id)}
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold text-gray-900 text-sm">{discount.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded font-mono tracking-wider">
                        {discount.code}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={TYPE_BADGE_VARIANT[discount.type]}>
                        {TYPE_LABELS[discount.type]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">
                      {formatValue(discount.type, discount.value)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {discount.appliesTo === "category" ? discount.targetLabel : "All Products"}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      <div>{discount.startDate}</div>
                      <div className="text-gray-300">→ {discount.endDate}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={status === "active" ? "success" : status === "upcoming" ? "info" : "neutral"}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-700">{discount.usageCount}</div>
                      {discount.usageLimit && (
                        <div className="text-xs text-gray-400">of {discount.usageLimit}</div>
                      )}
                      {discount.usageLimit && (
                        <div className="w-16 h-1 bg-gray-100 rounded-full mt-1">
                          <div
                            className="h-1 bg-[#D4A0A7] rounded-full"
                            style={{ width: `${Math.min(100, (discount.usageCount / discount.usageLimit) * 100)}%` }}
                          />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEdit(discount)}
                          className="p-1.5 text-gray-400 hover:text-[#D4A0A7] hover:bg-[#D4A0A7]/10 rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => deleteDiscount(discount.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <svg
                          className={`w-4 h-4 text-gray-300 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr key={`${discount.id}-expanded`} className="bg-gray-50/80">
                      <td colSpan={9} className="px-8 py-4">
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Min Order</p>
                            <p className="text-gray-700">₹{discount.minOrderValue}</p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Usage Limit</p>
                            <p className="text-gray-700">{discount.usageLimit ?? "Unlimited"}</p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Start Date</p>
                            <p className="text-gray-700">{new Date(discount.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">End Date</p>
                            <p className="text-gray-700">{new Date(discount.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <p className="font-medium">No discounts found</p>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Discount" : "Create Discount"}
        size="lg"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-sm font-medium bg-[#D4A0A7] text-white rounded-xl hover:bg-[#c48a93]"
            >
              {editingId ? "Save Changes" : "Create Discount"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Discount Name *</label>
              <input
                value={form.name ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Summer Sale"
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Coupon Code *</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={form.code ?? ""}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. SAVE20"
                  className="flex-1 px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 font-mono tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, code: generateCode() }))}
                  className="px-3 py-2.5 text-xs text-[#D4A0A7] border border-[#D4A0A7]/30 rounded-lg hover:bg-[#D4A0A7]/10 whitespace-nowrap"
                >
                  Auto Generate
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Discount Type</label>
              <select
                value={form.type ?? "percentage"}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as DiscountType }))}
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              >
                <option value="percentage">Percentage Off (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
                <option value="bogo">Buy One Get One</option>
                <option value="free-shipping">Free Shipping</option>
              </select>
            </div>
            {form.type !== "free-shipping" && (
              <div>
                <label className="text-xs font-medium text-gray-600">
                  Value ({form.type === "percentage" ? "%" : "₹"})
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.value ?? 0}
                  onChange={(e) => setForm((p) => ({ ...p, value: Number(e.target.value) }))}
                  className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Applies To</label>
            <div className="mt-2 flex gap-2">
              {(["all", "category"] as AppliesTo[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, appliesTo: a }))}
                  className={`flex-1 py-2 text-xs rounded-lg border transition-colors ${
                    form.appliesTo === a
                      ? "border-[#D4A0A7] bg-[#D4A0A7]/10 text-[#D4A0A7] font-medium"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {a === "all" ? "All Products" : "Specific Category"}
                </button>
              ))}
            </div>
            {form.appliesTo === "category" && (
              <select
                value={form.targetLabel ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, targetLabel: e.target.value }))}
                className="mt-2 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              >
                <option value="">Select category...</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Min Order Value (₹)</label>
              <input
                type="number"
                min={0}
                value={form.minOrderValue ?? 0}
                onChange={(e) => setForm((p) => ({ ...p, minOrderValue: Number(e.target.value) }))}
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Start Date</label>
              <input
                type="date"
                value={form.startDate ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">End Date</label>
              <input
                type="date"
                value={form.endDate ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Usage Limit (leave empty for unlimited)</label>
            <input
              type="number"
              min={1}
              value={form.usageLimit ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, usageLimit: e.target.value ? Number(e.target.value) : null }))
              }
              placeholder="Unlimited"
              className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-700">Active</p>
              <p className="text-xs text-gray-400">Enable this discount immediately</p>
            </div>
            <Toggle
              checked={form.isActive ?? true}
              onChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
            />
          </div>

          <DiscountPreview form={form} />
        </div>
      </Modal>
    </div>
  );
}
