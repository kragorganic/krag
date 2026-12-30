"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, ArrowLeft, AlertCircle } from "lucide-react";
import { slugify } from "@/lib/utils";
import { ProductImageManager } from "@/components/admin/ProductImageInput";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface VariantForm {
  name: string;
  flavor: string;
  weight: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
}

export default function NewProductPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [suggestedUsage, setSuggestedUsage] = useState("");
  const [allergens, setAllergens] = useState("");
  const [packageSize, setPackageSize] = useState("");
  const [basePrice, setBasePrice] = useState<number>(499);
  const [compareAtPrice, setCompareAtPrice] = useState<number | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isActive, setIsActive] = useState(true);

  // Images
  const [images, setImages] = useState<string[]>([]);

  // Variants
  const [variants, setVariants] = useState<VariantForm[]>([
    {
      name: "Rich Chocolate / 200g",
      flavor: "Rich Chocolate",
      weight: "200g",
      sku: "PROD-200G",
      price: 499,
      compareAtPrice: null,
      stock: 0,
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.categories?.length) {
          setCategories(data.categories);
          setCategoryId(data.categories[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    setSlug(slugify(val));
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        name: `Option ${variants.length + 1}`,
        flavor: "",
        weight: "",
        sku: `SKU-${Date.now().toString().slice(-4)}`,
        price: basePrice,
        compareAtPrice: compareAtPrice || null,
        stock: 0,
      },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) return;
    setVariants(variants.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      setErrorMessage("Please upload at least one product image or add an image URL.");
      return;
    }
    if (variants.length === 0) {
      setErrorMessage("At least one product variant/SKU is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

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
          name: v.name,
          flavor: v.flavor || undefined,
          weight: v.weight || undefined,
          sku: v.sku,
          price: Number(v.price),
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
          stock: Number(v.stock),
        })),
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.message || "Failed to create product.");
        setIsSubmitting(false);
        return;
      }

      router.push("/admin/products");
    } catch {
      setErrorMessage("Error submitting product. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 pb-4 border-b border-white/[0.08]">
        <Link
          href="/admin/products"
          className="p-2 bg-white/[0.05] border border-white/[0.12] rounded-xl hover:bg-white/[0.10] text-[#b8afa2]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#f5efe6]">
            Create New Product Formulation
          </h1>
          <p className="text-xs text-[#b8afa2]">
            Add a new supplement to the Krag Organic public store.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-500/12 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Basic Details */}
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
                onChange={handleNameChange}
                placeholder="e.g. PROKAM Chocolate Drink Pre-Mix"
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
                placeholder="prokam-chocolate-drink-pre-mix"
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
                placeholder="e.g. 200g"
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Subtitle / Key Tagline</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Nourishing Everyday, The Natural Way • Rich Chocolate Flavour"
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
                placeholder="Describe source purity, extraction process, and athletic benefits..."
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
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Compare-At Price (Optional Strikeout)</label>
              <input
                type="number"
                value={compareAtPrice ?? ""}
                onChange={(e) => setCompareAtPrice(e.target.value ? Number(e.target.value) : null)}
                placeholder="e.g. 650"
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Nutritional & Allergen Information */}
        <div className="atelier-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
            2. Ingredients &amp; Usage Directions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Full Ingredients List</label>
              <textarea
                rows={2}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="e.g. Wholesome Protein Blend, Premium Cocoa Solids, Whole Grain Flours."
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Suggested Usage Directions</label>
              <textarea
                rows={2}
                value={suggestedUsage}
                onChange={(e) => setSuggestedUsage(e.target.value)}
                placeholder="Mix 2 scoops with 200-250ml water or milk."
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Allergens &amp; Verification Notice</label>
              <textarea
                rows={2}
                value={allergens}
                onChange={(e) => setAllergens(e.target.value)}
                placeholder="List all allergens shown on the package."
                className="w-full px-3.5 py-2 atelier-input rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Images: File Upload + URL */}
        <ProductImageManager
          images={images}
          onChange={setImages}
          stepTitle="3. Product Imagery (Upload Image or Paste URL)"
        />

        {/* Variants & SKUs */}
        <div className="atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h2 className="font-serif text-base font-semibold text-[#f5efe6]">
              4. Variants, Flavors, &amp; Inventory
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
                    placeholder="e.g. Rich Chocolate / 200g"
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
                    placeholder="PROKAM-200G"
                    className="w-full px-2.5 py-1.5 atelier-input rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">Price (NPR)</label>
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
                  <label className="block text-[11px] font-semibold text-[#f5efe6] mb-1">Stock</label>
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
                    onClick={() => handleRemoveVariant(idx)}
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

        {/* Submit Actions */}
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
            {isSubmitting ? "Saving Product..." : "Publish Product Formulation"}
          </button>
        </div>
      </form>
    </div>
  );
}
