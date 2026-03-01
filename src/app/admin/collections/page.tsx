"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AdminCollection {
  slug: string;
  name: string;
  description: string;
  bannerImage?: string;
  bannerGradient: string;
  productCategory: string;
  sortOrder: number;
  isActive: boolean;
}

interface AdminProduct {
  id: string;
  category?: string;
}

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
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4 border border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        </div>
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

function DragHandle() {
  return (
    <div className="flex flex-col gap-[3px] cursor-grab active:cursor-grabbing p-1 opacity-40 hover:opacity-80 transition-opacity">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex gap-[3px]">
          {[0, 1].map((col) => (
            <div key={col} className="w-1 h-1 rounded-full bg-gray-500" />
          ))}
        </div>
      ))}
    </div>
  );
}

function BannerPreview({
  gradient,
  image,
  name,
}: {
  gradient: string;
  image?: string;
  name: string;
}) {
  return (
    <div
      className="w-20 h-14 rounded-lg flex-shrink-0 overflow-hidden relative border border-gray-100 shadow-sm"
      style={{ background: gradient || "linear-gradient(135deg, #D4A0A7, #8B6914)" }}
    >
      {image && (
        <img
          src={image}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-70"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      )}
      <div className="absolute inset-0 flex items-end p-1.5">
        <p className="text-white text-[9px] font-semibold leading-tight drop-shadow truncate w-full">
          {name}
        </p>
      </div>
    </div>
  );
}

export default function CollectionsPage() {
  const router = useRouter();

  const [collections, setCollections] = useState<AdminCollection[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("admin_collections");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [dragOverSlug, setDragOverSlug] = useState<string | null>(null);
  const dragSlugRef = useRef<string | null>(null);

  const products: AdminProduct[] = (() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("admin_products");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  })();

  const getProductCount = (category: string) =>
    products.filter((p) => p.category === category).length;

  const saveCollections = (updated: AdminCollection[]) => {
    setCollections(updated);
    try {
      localStorage.setItem("admin_collections", JSON.stringify(updated));
    } catch {}
  };

  const handleToggleActive = useCallback(
    (slug: string) => {
      const updated = collections.map((c) =>
        c.slug === slug ? { ...c, isActive: !c.isActive } : c
      );
      saveCollections(updated);
    },
    [collections]
  );

  const handleDelete = useCallback(
    (slug: string) => {
      saveCollections(collections.filter((c) => c.slug !== slug));
      setDeleteTarget(null);
    },
    [collections]
  );

  const sorted = [...collections].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleDragStart = (e: React.DragEvent, slug: string) => {
    dragSlugRef.current = slug;
    e.dataTransfer.effectAllowed = "move";
    const target = e.currentTarget as HTMLElement;
    setTimeout(() => {
      target.style.opacity = "0.4";
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    dragSlugRef.current = null;
    setDragOverSlug(null);
    (e.currentTarget as HTMLElement).style.opacity = "1";
  };

  const handleDragOver = (e: React.DragEvent, slug: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragSlugRef.current !== slug) {
      setDragOverSlug(slug);
    }
  };

  const handleDragLeave = () => {
    setDragOverSlug(null);
  };

  const handleDrop = (e: React.DragEvent, targetSlug: string) => {
    e.preventDefault();
    const fromSlug = dragSlugRef.current;
    if (!fromSlug || fromSlug === targetSlug) {
      setDragOverSlug(null);
      return;
    }

    const sortedCopy = [...sorted];
    const fromIdx = sortedCopy.findIndex((c) => c.slug === fromSlug);
    const toIdx = sortedCopy.findIndex((c) => c.slug === targetSlug);

    if (fromIdx === -1 || toIdx === -1) return;

    const [removed] = sortedCopy.splice(fromIdx, 1);
    sortedCopy.splice(toIdx, 0, removed);

    const reordered = sortedCopy.map((c, idx) => ({ ...c, sortOrder: idx }));
    saveCollections(reordered);
    setDragOverSlug(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Collections</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {collections.length} collections · Drag to reorder
            </p>
          </div>
          <Link
            href="/admin/collections/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4A0A7] hover:bg-[#c48a93] text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Collection
          </Link>
        </div>

        {collections.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">No collections yet</p>
            <p className="text-sm text-gray-400 mt-1">Create your first collection to organize products</p>
            <Link
              href="/admin/collections/new"
              className="mt-4 px-4 py-2 bg-[#D4A0A7] text-white text-sm font-medium rounded-lg hover:bg-[#c48a93] transition-colors"
            >
              Create Collection
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Drag hint */}
            <div className="flex items-center gap-2 text-xs text-gray-400 px-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              Drag cards to reorder collections
            </div>

            {sorted.map((collection) => {
              const isDropTarget = dragOverSlug === collection.slug;
              const productCount = getProductCount(collection.productCategory);

              return (
                <div
                  key={collection.slug}
                  draggable
                  onDragStart={(e) => handleDragStart(e, collection.slug)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, collection.slug)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, collection.slug)}
                  className={`bg-white rounded-xl border p-4 transition-all duration-150 ${
                    isDropTarget
                      ? "border-[#D4A0A7] ring-2 ring-[#D4A0A7]/30 shadow-md scale-[1.01]"
                      : "border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Drag handle */}
                    <DragHandle />

                    {/* Banner preview */}
                    <BannerPreview
                      gradient={collection.bannerGradient}
                      image={collection.bannerImage}
                      name={collection.name}
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 truncate">{collection.name}</h3>
                        {!collection.isActive && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 border border-gray-200 font-medium">
                            Inactive
                          </span>
                        )}
                      </div>
                      {collection.description && (
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{collection.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                          </svg>
                          {productCount} product{productCount !== 1 ? "s" : ""}
                        </span>
                        {collection.productCategory && (
                          <span className="text-xs px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100 font-medium">
                            {collection.productCategory
                              .split("-")
                              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                              .join(" ")}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">Order: #{collection.sortOrder + 1}</span>
                      </div>
                    </div>

                    {/* Active toggle */}
                    <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <label className="flex flex-col items-center gap-1 cursor-pointer">
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={collection.isActive}
                            onChange={() => handleToggleActive(collection.slug)}
                          />
                          <div
                            className={`w-10 h-5 rounded-full transition-colors duration-200 ${
                              collection.isActive ? "bg-[#D4A0A7]" : "bg-gray-200"
                            }`}
                          />
                          <div
                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                              collection.isActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </div>
                        <span className="text-[10px] font-medium text-gray-400">
                          {collection.isActive ? "Active" : "Inactive"}
                        </span>
                      </label>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => router.push(`/admin/collections/${collection.slug}`)}
                        className="p-2 text-gray-400 hover:text-[#D4A0A7] hover:bg-[#D4A0A7]/10 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteTarget(collection.slug)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Collection"
        message="This collection will be permanently removed. Products won't be deleted."
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
