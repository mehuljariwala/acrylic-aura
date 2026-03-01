"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface ColorVariant {
  name: string;
  hex: string;
}

interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  category: string;
  price: string;
  originalPrice: string;
  unit: string;
  mainImage: string;
  images: string[];
  colors: ColorVariant[];
  inStock: boolean;
  badge: string;
  featured: boolean;
  material: string;
  width: string;
  care: string;
  rating: string;
  reviewCount: string;
}

interface AdminProduct extends ProductFormData {
  id: string;
  discount?: string;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES = [
  { value: "earrings", label: "Earrings" },
  { value: "statement-earrings", label: "Statement Earrings" },
  { value: "studs", label: "Studs" },
  { value: "hoops", label: "Hoops" },
  { value: "personalized", label: "Personalized" },
  { value: "bridal", label: "Bridal" },
  { value: "sets", label: "Sets" },
];

const UNITS = [
  { value: "Per piece", label: "Per piece" },
  { value: "Per pair", label: "Per pair" },
  { value: "Per set", label: "Per set" },
];

const BADGES = [
  { value: "", label: "None" },
  { value: "New", label: "New" },
  { value: "Sale", label: "Sale" },
  { value: "Limited", label: "Limited" },
];

const DRAFT_KEY = "admin_product_draft";

const EMPTY_FORM: ProductFormData = {
  name: "",
  slug: "",
  description: "",
  category: "",
  price: "",
  originalPrice: "",
  unit: "Per piece",
  mainImage: "",
  images: [],
  colors: [],
  inStock: true,
  badge: "",
  featured: false,
  material: "",
  width: "",
  care: "",
  rating: "",
  reviewCount: "",
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-");
}

function calculateDiscount(price: number, originalPrice: number): string {
  if (!originalPrice || originalPrice <= price) return "";
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return `${pct}% OFF`;
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div
          className={`w-11 h-6 rounded-full transition-colors duration-200 ${checked ? "bg-[#D4A0A7]" : "bg-gray-200"}`}
        />
        <div
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </div>
      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
    </label>
  );
}

function SectionCard({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm p-6 ${className}`}>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>
      {children}
    </div>
  );
}

function InputField({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-600 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}

const INPUT_CLASS =
  "w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#D4A0A7] focus:ring-2 focus:ring-[#D4A0A7]/20 transition-colors bg-white text-gray-900 placeholder-gray-400";
const INPUT_ERROR_CLASS =
  "w-full border border-red-400 bg-red-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-colors text-gray-900 placeholder-gray-400";

function ConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
        <h3 className="text-base font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-5">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductFormPage() {
  const params = useParams();
  const router = useRouter();
  const action = params.action as string;
  const isNew = action === "new";

  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedToast, setSavedToast] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#D4A0A7");
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isNew) {
      try {
        const draft = localStorage.getItem(DRAFT_KEY);
        if (draft) {
          const parsed = JSON.parse(draft);
          setForm(parsed);
          setIsDirty(true);
        }
      } catch {}
    } else {
      try {
        const stored = localStorage.getItem("admin_products");
        if (stored) {
          const products: AdminProduct[] = JSON.parse(stored);
          const found = products.find((p) => p.id === action);
          if (found) {
            const { id: _id, discount: _d, createdAt: _c, updatedAt: _u, ...rest } = found;
            setForm({ ...EMPTY_FORM, ...rest });
            setSlugManuallyEdited(true);
          }
        }
      } catch {}
    }
  }, [action, isNew]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const saveDraft = useCallback((data: ProductFormData) => {
    if (!isNew) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } catch {}
    }, 800);
  }, [isNew]);

  const updateField = <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name" && !slugManuallyEdited) {
        next.slug = slugify(value as string);
      }
      setIsDirty(true);
      saveDraft(next);
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};
    if (!form.name.trim()) newErrors.name = "Product name is required";
    if (!form.slug.trim()) newErrors.slug = "Slug is required";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      newErrors.price = "Valid price is required";
    }
    if (!form.category) newErrors.category = "Category is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildProduct = (): AdminProduct => {
    const now = new Date().toISOString();
    const priceNum = Number(form.price);
    const origNum = Number(form.originalPrice);
    return {
      ...form,
      id: isNew ? `prod_${Date.now()}` : action,
      discount: origNum > priceNum ? calculateDiscount(priceNum, origNum) : undefined,
      createdAt: isNew ? now : (() => {
        try {
          const stored = localStorage.getItem("admin_products");
          if (stored) {
            const products: AdminProduct[] = JSON.parse(stored);
            const found = products.find((p) => p.id === action);
            return found?.createdAt || now;
          }
        } catch {}
        return now;
      })(),
      updatedAt: now,
    };
  };

  const persistProduct = (product: AdminProduct) => {
    try {
      const stored = localStorage.getItem("admin_products");
      const products: AdminProduct[] = stored ? JSON.parse(stored) : [];
      if (isNew) {
        products.unshift(product);
      } else {
        const idx = products.findIndex((p) => p.id === action);
        if (idx >= 0) products[idx] = product;
        else products.unshift(product);
      }
      localStorage.setItem("admin_products", JSON.stringify(products));
      if (isNew) localStorage.removeItem(DRAFT_KEY);
    } catch {}
  };

  const handleSave = async (redirect = true) => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    const product = buildProduct();
    persistProduct(product);
    setIsDirty(false);
    setIsSaving(false);
    setSavedToast("Product saved successfully!");
    setTimeout(() => setSavedToast(""), 3000);
    if (redirect) {
      router.push("/admin/products");
    } else {
      setForm(EMPTY_FORM);
      setSlugManuallyEdited(false);
      setSavedToast("Product saved! Ready for another.");
    }
  };

  const handleDelete = () => {
    try {
      const stored = localStorage.getItem("admin_products");
      if (stored) {
        const products: AdminProduct[] = JSON.parse(stored);
        const updated = products.filter((p) => p.id !== action);
        localStorage.setItem("admin_products", JSON.stringify(updated));
      }
    } catch {}
    router.push("/admin/products");
  };

  const addImage = () => updateField("images", [...form.images, ""]);

  const updateImage = (idx: number, val: string) => {
    const next = [...form.images];
    next[idx] = val;
    updateField("images", next);
  };

  const removeImage = (idx: number) => {
    updateField("images", form.images.filter((_, i) => i !== idx));
  };

  const addColor = () => {
    if (!newColorName.trim()) return;
    updateField("colors", [...form.colors, { name: newColorName.trim(), hex: newColorHex }]);
    setNewColorName("");
    setNewColorHex("#D4A0A7");
  };

  const removeColor = (idx: number) => {
    updateField("colors", form.colors.filter((_, i) => i !== idx));
  };

  const priceNum = Number(form.price);
  const origNum = Number(form.originalPrice);
  const discountPct = origNum > priceNum && priceNum > 0 ? calculateDiscount(priceNum, origNum) : null;

  const allImages = [form.mainImage, ...form.images].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast */}
      {savedToast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 animate-in slide-in-from-top-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          {savedToast}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/admin/products"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isNew ? "Add New Product" : "Edit Product"}
            </h1>
            {isDirty && (
              <p className="text-xs text-amber-600 mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full inline-block" />
                Unsaved changes
              </p>
            )}
          </div>
          {!isNew && (
            <button
              onClick={() => setDeleteDialogOpen(true)}
              className="ml-auto flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Product
            </button>
          )}
        </div>

        <div className="space-y-5">
          {/* Basic Info */}
          <SectionCard title="Basic Information">
            <div className="grid gap-4">
              <InputField label="Product Name" required error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Rose Gold Crystal Drop Earrings"
                  className={errors.name ? INPUT_ERROR_CLASS : INPUT_CLASS}
                />
              </InputField>

              <InputField
                label="Slug"
                required
                error={errors.slug}
                hint="URL-friendly identifier. Auto-generated from name."
              >
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    updateField("slug", slugify(e.target.value));
                  }}
                  placeholder="product-slug-here"
                  className={errors.slug ? INPUT_ERROR_CLASS : INPUT_CLASS}
                />
              </InputField>

              <InputField label="Description">
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe the product..."
                  className={INPUT_CLASS}
                />
              </InputField>

              <InputField label="Category" required error={errors.category}>
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className={errors.category ? INPUT_ERROR_CLASS : INPUT_CLASS}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </InputField>
            </div>
          </SectionCard>

          {/* Pricing */}
          <SectionCard title="Pricing">
            <div className="grid sm:grid-cols-2 gap-4">
              <InputField label="Price (₹)" required error={errors.price}>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="0"
                    className={`${errors.price ? INPUT_ERROR_CLASS : INPUT_CLASS} pl-8`}
                  />
                </div>
              </InputField>

              <InputField
                label="Original Price (₹)"
                hint="Set higher than price to show discount"
              >
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={(e) => updateField("originalPrice", e.target.value)}
                    placeholder="0"
                    className={`${INPUT_CLASS} pl-8`}
                  />
                </div>
              </InputField>

              {discountPct && (
                <div className="sm:col-span-2">
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a2 2 0 012-2z" />
                    </svg>
                    <span className="text-sm font-semibold text-green-700">Discount: {discountPct}</span>
                    <span className="text-xs text-green-600">will be shown on product</span>
                  </div>
                </div>
              )}

              <InputField label="Unit">
                <select
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  className={INPUT_CLASS}
                >
                  {UNITS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </InputField>
            </div>
          </SectionCard>

          {/* Images */}
          <SectionCard title="Images">
            <div className="space-y-4">
              <InputField label="Main Image URL">
                <input
                  type="url"
                  value={form.mainImage}
                  onChange={(e) => updateField("mainImage", e.target.value)}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </InputField>

              {form.mainImage && (
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <img
                    src={form.mainImage}
                    alt="Main preview"
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-600">Main Image Preview</p>
                    <p className="text-xs text-gray-400 mt-0.5 break-all max-w-xs">{form.mainImage}</p>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-700">Additional Images</p>
                  <button
                    type="button"
                    onClick={addImage}
                    className="flex items-center gap-1 text-sm text-[#D4A0A7] hover:text-[#c48a93] font-medium transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Image
                  </button>
                </div>
                <div className="space-y-2">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="url"
                        value={img}
                        onChange={(e) => updateImage(idx, e.target.value)}
                        placeholder={`Additional image ${idx + 1} URL`}
                        className={INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="flex-shrink-0 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                {allImages.length > 1 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {allImages.slice(1).map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`Image ${idx + 2}`}
                        className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </SectionCard>

          {/* Variants */}
          <SectionCard title="Color Variants">
            <div className="space-y-4">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <InputField label="Color Name">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="e.g. Royal Blue"
                      className={INPUT_CLASS}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addColor())}
                    />
                  </InputField>
                </div>
                <div className="flex-shrink-0">
                  <InputField label="Hex">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer p-0.5 bg-white"
                      />
                      <input
                        type="text"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#D4A0A7] focus:ring-2 focus:ring-[#D4A0A7]/20"
                      />
                    </div>
                  </InputField>
                </div>
                <button
                  type="button"
                  onClick={addColor}
                  disabled={!newColorName.trim()}
                  className="flex-shrink-0 px-4 py-2.5 bg-[#D4A0A7] text-white text-sm font-medium rounded-lg hover:bg-[#c48a93] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
              </div>

              {form.colors.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full group"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white shadow-sm ring-1 ring-gray-200"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-sm font-medium text-gray-700">{color.name}</span>
                      <span className="text-xs text-gray-400 font-mono">{color.hex}</span>
                      <button
                        type="button"
                        onClick={() => removeColor(idx)}
                        className="text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SectionCard>

          {/* Inventory */}
          <SectionCard title="Inventory & Status">
            <div className="grid sm:grid-cols-2 gap-5">
              <Toggle
                checked={form.inStock}
                onChange={(v) => updateField("inStock", v)}
                label="In Stock"
              />
              <Toggle
                checked={form.featured}
                onChange={(v) => updateField("featured", v)}
                label="Featured Product"
              />

              <InputField label="Badge">
                <select
                  value={form.badge}
                  onChange={(e) => updateField("badge", e.target.value)}
                  className={INPUT_CLASS}
                >
                  {BADGES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </InputField>

              <InputField label="Rating (0–5)">
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={(e) => updateField("rating", e.target.value)}
                  placeholder="4.5"
                  className={INPUT_CLASS}
                />
              </InputField>

              <InputField label="Review Count">
                <input
                  type="number"
                  min="0"
                  value={form.reviewCount}
                  onChange={(e) => updateField("reviewCount", e.target.value)}
                  placeholder="0"
                  className={INPUT_CLASS}
                />
              </InputField>
            </div>
          </SectionCard>

          {/* SEO / Details */}
          <SectionCard title="Product Details & SEO">
            <div className="grid gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <InputField label="Material" hint="e.g. 100% Pure Cotton">
                  <input
                    type="text"
                    value={form.material}
                    onChange={(e) => updateField("material", e.target.value)}
                    placeholder="Pure cotton, silk blend..."
                    className={INPUT_CLASS}
                  />
                </InputField>
                <InputField label="Width" hint="e.g. 44 inches">
                  <input
                    type="text"
                    value={form.width}
                    onChange={(e) => updateField("width", e.target.value)}
                    placeholder="44 inches"
                    className={INPUT_CLASS}
                  />
                </InputField>
              </div>
              <InputField label="Care Instructions">
                <textarea
                  rows={3}
                  value={form.care}
                  onChange={(e) => updateField("care", e.target.value)}
                  placeholder="Dry clean only, hand wash in cold water..."
                  className={INPUT_CLASS}
                />
              </InputField>
            </div>
          </SectionCard>

          {/* Actions */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={isSaving}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D4A0A7] hover:bg-[#c48a93] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {isSaving ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {isSaving ? "Saving..." : "Save Product"}
            </button>

            {isNew && (
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={isSaving}
                className="flex items-center justify-center gap-2 px-5 py-2.5 border border-[#D4A0A7] text-[#D4A0A7] hover:bg-[#D4A0A7]/10 text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Save & Add Another
              </button>
            )}

            <Link
              href="/admin/products"
              className="flex items-center justify-center px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors sm:ml-auto"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Product"
        message="This will permanently delete the product. This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
