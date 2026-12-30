"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trash2, Plus, ArrowLeft, AlertCircle, Check } from "lucide-react";
import { ProductImageManager } from "@/components/admin/ProductImageInput";

interface Category {
  id: string;
  name: string;
}

interface Variant {
  id?: string;
  name: string;
  flavor?: string | null;
  weight?: string | null;
  sku: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
}

interface EditProductFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialProduct: any;
  categories: Category[];
}

export function EditProductForm({ initialProduct, categories }: EditProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct.name);
  const [slug, setSlug] = useState(initialProduct.slug);
  const [categoryId, setCategoryId] = useState(initialProduct.categoryId);
  const [subtitle, setSubtitle] = useState(initialProduct.subtitle || "");
  const [description, setDescription] = useState(initialProduct.description);
  const [ingredients] = useState(initialProduct.ingredients || "");
  const [suggestedUsage] = useState(initialProduct.suggestedUsage || "");
  const [allergens] = useState(initialProduct.allergens || "");
  const [packageSize, setPackageSize] = useState(initialProduct.packageSize || "");
  const [basePrice, setBasePrice] = useState(initialProduct.basePrice);
  const [compareAtPrice, setCompareAtPrice] = useState<number | null>(initialProduct.compareAtPrice);
  const [isFeatured, setIsFeatured] = useState(initialProduct.isFeatured);
  const [isBestseller, setIsBestseller] = useState(initialProduct.isBestseller);
  const [isNewArrival, setIsNewArrival] = useState(initialProduct.isNewArrival);
  const [isActive, setIsActive] = useState(initialProduct.isActive);

  // Images
  const [images, setImages] = useState<string[]>(
    initialProduct.images?.map((img: { url: string }) => img.url) || []
  );

  // Variants
  const [variants, setVariants] = useState<Variant[]>(initialProduct.variants || []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        name: "New Option",
        flavor: "",
        weight: "",
        sku: `${initialProduct.slug.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        price: basePrice,
        compareAtPrice: compareAtPrice || null,
        stock: 20,
      },
    ]);
  };

  const handleArchive = async () => {
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}?mode=archive`, {
        method: "DELETE",
      });
      if (res.ok) {
        setIsActive(false);
        setSuccessMessage("Product archived successfully.");
        router.refresh();
      } else {
        setErrorMessage("Failed to archive product.");
      }
    } catch {
      setErrorMessage("Failed to archive product.");
    }
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    setErrorMessage("");
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setErrorMessage(data.message || "Failed to remove product.");
        setIsRemoving(false);
      }
    } catch {
      setErrorMessage("Failed to remove product.");
      setIsRemoving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      setErrorMessage("Please upload at least one product image or add an image URL.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const payload = {
        name,
        slug,
        categoryId,
        subtitle: subtitle || undefined,
        description,
        ingredients: ingredients || undefined,
        suggestedUsage: suggestedUsage || undefined,
        allergens: allergens || undefined,
        packageSize: packageSize || undefined,
        basePrice: Number(basePrice),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        isFeatured,
        isBestseller,
        isNewArrival,
        isActive,
        images,
        variants: variants.map((v) => ({
          id: v.id,
          name: v.name,
          flavor: v.flavor || undefined,
          weight: v.weight || undefined,
          sku: v.sku,
          price: Number(v.price),
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
          stock: Number(v.stock),
        })),
      };

      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.message || "Failed to update product.");
        setIsSubmitting(false);
        return;
      }

      setSuccessMessage("Product updated successfully!");
      router.refresh();
    } catch {
      setErrorMessage("Error updating product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/products"
            className="p-2 bg-white/[0.05] border border-white/[0.12] rounded-xl hover:bg-white/[0.10] text-[#b8afa2]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#f5efe6]">
              Edit: {initialProduct.name}
            </h1>
            <p className="text-xs text-[#b8afa2]">
              Update pricing, inventory, flavors, and storefront visibility.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleArchive}
            className="px-4 py-2 border border-amber-500/30 text-amber-300 bg-amber-500/12 text-xs font-semibold rounded-xl hover:bg-amber-500/20"
          >
            Archive Product
          </button>

          {confirmRemove ? (
            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={isRemoving}
                onClick={handleRemove}
                className="px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl hover:bg-rose-500 disabled:opacity-50"
              >
                {isRemoving ? "Removing..." : "Confirm Remove"}
              </button>
              <button
                type="button"
                disabled={isRemoving}
                onClick={() => setConfirmRemove(false)}
                className="px-3 py-2 bg-white/[0.06] border border-white/[0.12] text-[#b8afa2] text-xs font-semibold rounded-xl hover:text-[#f5efe6]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              className="px-4 py-2 border border-rose-500/30 text-rose-300 bg-rose-500/12 text-xs font-semibold rounded-xl hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors flex items-center space-x-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Product</span>
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-500/12 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-500/12 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Core Details */}
        <div className="atelier-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
            1. Core Formulation Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">URL Slug *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Package Sizing</label>
              <input
                type="text"
                value={packageSize}
                onChange={(e) => setPackageSize(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Subtitle / Key Tagline</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Detailed Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Base Price (NPR) *</label>
              <input
                type="number"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Compare-At Price</label>
              <input
                type="number"
                value={compareAtPrice ?? ""}
                onChange={(e) => setCompareAtPrice(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h2 className="font-serif text-base font-semibold text-[#f5efe6]">
              2. Variants &amp; Current Stock
            </h2>
            <button
              type="button"
              onClick={handleAddVariant}
              className="flex items-center space-x-1 text-xs text-[#d9a760] font-semibold hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Variant</span>
            </button>
          </div>

          <div className="space-y-4">
            {variants.map((v, idx) => (
              <div key={idx} className="p-4 bg-[#0e0c0a] border border-white/[0.08] rounded-xl grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">Variant Name</label>
                  <input
                    type="text"
                    required
                    value={v.name}
                    onChange={(e) => {
                      const updated = [...variants];
                      updated[idx].name = e.target.value;
                      setVariants(updated);
                    }}
                    className="w-full px-2.5 py-1.5 atelier-input rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={v.sku}
                    onChange={(e) => {
                      const updated = [...variants];
                      updated[idx].sku = e.target.value;
                      setVariants(updated);
                    }}
                    className="w-full px-2.5 py-1.5 atelier-input rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">Price</label>
                  <input
                    type="number"
                    required
                    value={v.price}
                    onChange={(e) => {
                      const updated = [...variants];
                      updated[idx].price = Number(e.target.value);
                      setVariants(updated);
                    }}
                    className="w-full px-2.5 py-1.5 atelier-input rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">Stock Level</label>
                  <input
                    type="number"
                    required
                    value={v.stock}
                    onChange={(e) => {
                      const updated = [...variants];
                      updated[idx].stock = Number(e.target.value);
                      setVariants(updated);
                    }}
                    className="w-full px-2.5 py-1.5 atelier-input rounded-lg text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (variants.length <= 1) return;
                      setVariants(variants.filter((_, i) => i !== idx));
                    }}
                    disabled={variants.length <= 1}
                    className="p-2 text-rose-400 hover:bg-rose-500/12 rounded-lg disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Images: File Upload + URL */}
        <ProductImageManager
          images={images}
          onChange={setImages}
          stepTitle="3. Product Imagery (Upload Image or Paste URL)"
        />

        {/* Merchandising Toggles */}
        <div className="atelier-card rounded-2xl p-6 flex flex-wrap gap-6">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="accent-[#d9a760] rounded"
            />
            <span className="font-semibold text-[#f5efe6]">Featured Formulation</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isBestseller}
              onChange={(e) => setIsBestseller(e.target.checked)}
              className="accent-[#d9a760] rounded"
            />
            <span className="font-semibold text-[#f5efe6]">Bestseller Badge</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
              className="accent-[#d9a760] rounded"
            />
            <span className="font-semibold text-[#f5efe6]">New Arrival Badge</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#d9a760] rounded"
            />
            <span className="font-semibold text-[#f5efe6]">Active on Storefront</span>
          </label>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/admin/products"
            className="px-6 py-3 bg-white/[0.05] border border-white/[0.12] text-[#b8afa2] font-semibold rounded-xl hover:bg-white/[0.09]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Updating..." : "Save Product Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
