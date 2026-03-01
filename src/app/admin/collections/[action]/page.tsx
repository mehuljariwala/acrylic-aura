"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface AdminCollection {
  slug: string;
  name: string;
  description: string;
  bannerImage: string;
  bannerGradient: string;
  productCategory: string;
  sortOrder: number;
  isActive: boolean;
}

interface AdminProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  category?: string;
  inStock?: boolean;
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

const GRADIENT_PRESETS = [
  { label: "Gold Sunset", value: "linear-gradient(135deg, #D4A0A7 0%, #8B6914 100%)" },
  { label: "Rose Pink", value: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
  { label: "Ocean Blue", value: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
  { label: "Forest Green", value: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" },
  { label: "Royal Purple", value: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)" },
  { label: "Deep Navy", value: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" },
  { label: "Warm Terracotta", value: "linear-gradient(135deg, #f77062 0%, #fe5196 100%)" },
  { label: "Midnight", value: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)" },
];

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-");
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

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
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
      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <span>⚠</span>
          {error}
        </p>
      )}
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
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  bannerImage: "",
  bannerGradient: "linear-gradient(135deg, #D4A0A7 0%, #8B6914 100%)",
  productCategory: "",
  isActive: true,
  includedProductIds: [] as string[],
};

type CollectionFormData = typeof EMPTY_FORM;

export default function CollectionFormPage() {
  const params = useParams();
  const router = useRouter();
  const action = params.action as string;
  const isNew = action === "new";

  const [form, setForm] = useState<CollectionFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CollectionFormData, string>>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedToast, setSavedToast] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("admin_products");
      if (stored) setProducts(JSON.parse(stored));
    } catch {}
  }, []);

  useEffect(() => {
    if (isNew) return;
    try {
      const stored = localStorage.getItem("admin_collections");
      if (stored) {
        const collections: AdminCollection[] = JSON.parse(stored);
        const found = collections.find((c) => c.slug === action);
        if (found) {
          const { slug: _s, sortOrder: _so, ...rest } = found;
          setForm({
            ...EMPTY_FORM,
            ...rest,
            includedProductIds: [],
          });
          setSlugManuallyEdited(true);
        }
      }
    } catch {}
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

  const saveDraft = useCallback(
    (data: CollectionFormData) => {
      if (!isNew) return;
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
      draftTimerRef.current = setTimeout(() => {
        try {
          localStorage.setItem("admin_collection_draft", JSON.stringify(data));
        } catch {}
      }, 800);
    },
    [isNew]
  );

  const updateField = <K extends keyof CollectionFormData>(key: K, value: CollectionFormData[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name" && !slugManuallyEdited) {
        (next as CollectionFormData).slug = slugify(value as string);
      }
      setIsDirty(true);
      saveDraft(next);
      return next;
    });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CollectionFormData, string>> = {};
    if (!form.name.trim()) newErrors.name = "Collection name is required";
    if (!form.slug.trim()) newErrors.slug = "Slug is required";
    if (!form.productCategory) newErrors.productCategory = "Product category is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 300));

    try {
      const stored = localStorage.getItem("admin_collections");
      const collections: AdminCollection[] = stored ? JSON.parse(stored) : [];

      const collection: AdminCollection = {
        slug: form.slug,
        name: form.name,
        description: form.description,
        bannerImage: form.bannerImage,
        bannerGradient: form.bannerGradient,
        productCategory: form.productCategory,
        isActive: form.isActive,
        sortOrder: isNew
          ? collections.length
          : (collections.find((c) => c.slug === action)?.sortOrder ?? collections.length),
      };

      if (isNew) {
        collections.push(collection);
      } else {
        const idx = collections.findIndex((c) => c.slug === action);
        if (idx >= 0) collections[idx] = collection;
        else collections.push(collection);
      }

      localStorage.setItem("admin_collections", JSON.stringify(collections));
      if (isNew) localStorage.removeItem("admin_collection_draft");
    } catch {}

    setIsDirty(false);
    setIsSaving(false);
    setSavedToast("Collection saved!");
    setTimeout(() => setSavedToast(""), 3000);
    router.push("/admin/collections");
  };

  const handleDelete = () => {
    try {
      const stored = localStorage.getItem("admin_collections");
      if (stored) {
        const collections: AdminCollection[] = JSON.parse(stored);
        localStorage.setItem(
          "admin_collections",
          JSON.stringify(collections.filter((c) => c.slug !== action))
        );
      }
    } catch {}
    router.push("/admin/collections");
  };

  const toggleProductInclude = (productId: string) => {
    const current = form.includedProductIds;
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    updateField("includedProductIds", next);
  };

  const categoryProducts = form.productCategory
    ? products.filter((p) => p.category === form.productCategory)
    : [];

  const filteredProducts = productSearch.trim()
    ? categoryProducts.filter((p) =>
        p.name.toLowerCase().includes(productSearch.toLowerCase())
      )
    : categoryProducts;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);

  return (
    <div className="min-h-screen bg-gray-50">
      {savedToast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2">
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
            href="/admin/collections"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isNew ? "Add New Collection" : "Edit Collection"}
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
              Delete
            </button>
          )}
        </div>

        <div className="space-y-5">
          {/* Basic Info */}
          <SectionCard title="Collection Information">
            <div className="grid gap-4">
              <InputField label="Collection Name" required error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Bridal Jewelry Collection"
                  className={errors.name ? INPUT_ERROR_CLASS : INPUT_CLASS}
                />
              </InputField>

              <InputField label="Slug" required error={errors.slug} hint="Auto-generated from name, used in URLs">
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    updateField("slug", slugify(e.target.value));
                  }}
                  placeholder="bridal-jewelry-collection"
                  className={errors.slug ? INPUT_ERROR_CLASS : INPUT_CLASS}
                />
              </InputField>

              <InputField label="Description">
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe this collection..."
                  className={INPUT_CLASS}
                />
              </InputField>

              <InputField label="Product Category" required error={errors.productCategory} hint="Which product category is shown in this collection">
                <select
                  value={form.productCategory}
                  onChange={(e) => updateField("productCategory", e.target.value)}
                  className={errors.productCategory ? INPUT_ERROR_CLASS : INPUT_CLASS}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </InputField>

              <Toggle
                checked={form.isActive}
                onChange={(v) => updateField("isActive", v)}
                label="Active (visible on storefront)"
              />
            </div>
          </SectionCard>

          {/* Banner */}
          <SectionCard title="Banner & Appearance">
            <div className="grid gap-5">
              <InputField label="Banner Gradient" hint="CSS gradient value for the collection banner">
                <input
                  type="text"
                  value={form.bannerGradient}
                  onChange={(e) => updateField("bannerGradient", e.target.value)}
                  placeholder="linear-gradient(135deg, #D4A0A7 0%, #8B6914 100%)"
                  className={INPUT_CLASS}
                />
              </InputField>

              {/* Gradient Presets */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Quick Presets</p>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => updateField("bannerGradient", preset.value)}
                      title={preset.label}
                      className={`w-full aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                        form.bannerGradient === preset.value
                          ? "border-gray-800 scale-110 shadow-md"
                          : "border-transparent"
                      }`}
                      style={{ background: preset.value }}
                    />
                  ))}
                </div>
              </div>

              {/* Live Banner Preview */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Live Preview</p>
                <div
                  className="w-full h-32 rounded-xl overflow-hidden relative border border-gray-200 shadow-inner"
                  style={{ background: form.bannerGradient }}
                >
                  {form.bannerImage && (
                    <img
                      src={form.bannerImage}
                      alt="Banner"
                      className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  )}
                  <div className="absolute inset-0 flex flex-col justify-end p-4">
                    <h3 className="text-white font-bold text-lg drop-shadow-lg">
                      {form.name || "Collection Name"}
                    </h3>
                    {form.description && (
                      <p className="text-white/80 text-sm mt-0.5 line-clamp-1">{form.description}</p>
                    )}
                  </div>
                </div>
              </div>

              <InputField label="Banner Image URL" hint="Optional overlay image on banner">
                <input
                  type="url"
                  value={form.bannerImage}
                  onChange={(e) => updateField("bannerImage", e.target.value)}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </InputField>
            </div>
          </SectionCard>

          {/* Products */}
          <SectionCard title={`Products in Collection ${form.productCategory ? `(${categoryProducts.length} available)` : ""}`}>
            {!form.productCategory ? (
              <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <svg className="w-5 h-5 text-amber-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-amber-700">Select a product category above to see matching products</p>
              </div>
            ) : categoryProducts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">No products found in this category</p>
                <Link
                  href="/admin/products/new"
                  className="mt-2 inline-flex items-center gap-1 text-sm text-[#D4A0A7] hover:underline font-medium"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add products
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <svg
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/30 focus:border-[#D4A0A7]"
                    />
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {form.includedProductIds.length} selected
                  </span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {filteredProducts.map((product) => {
                    const isIncluded = form.includedProductIds.includes(product.id);
                    return (
                      <label
                        key={product.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isIncluded
                            ? "bg-[#D4A0A7]/8 border-[#D4A0A7]/40"
                            : "bg-white border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isIncluded}
                          onChange={() => toggleProductInclude(product.id)}
                          className="w-4 h-4 rounded border-gray-300 accent-[#D4A0A7] flex-shrink-0"
                        />
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-10 h-10 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-100 rounded-lg border border-gray-200 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
                          <p className="text-xs text-gray-400">{formatPrice(product.price)}</p>
                        </div>
                        {product.inStock === false && (
                          <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 flex-shrink-0">
                            Out of Stock
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>

                {filteredProducts.length === 0 && (
                  <p className="text-center py-4 text-sm text-gray-400">No products match your search</p>
                )}
              </div>
            )}
          </SectionCard>

          {/* Actions */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D4A0A7] hover:bg-[#c48a93] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 shadow-sm"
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
              {isSaving ? "Saving..." : "Save Collection"}
            </button>

            <Link
              href="/admin/collections"
              className="flex items-center justify-center px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors sm:ml-auto"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Collection"
        message="This will permanently delete the collection. Products will not be affected."
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
