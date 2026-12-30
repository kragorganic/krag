"use client";

import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/catalog/ProductCard";
import { FilterBar } from "./FilterBar";
import { filterCatalog, type CatalogProduct } from "./filter-catalog";
import { Sparkles, PackageX } from "lucide-react";

interface CatalogProps {
  categories: { id: string; name: string; slug: string }[];
  catalog: CatalogProduct[];
}

export function Catalog({ categories, catalog }: CatalogProps) {
  const params = useSearchParams();
  const products = filterCatalog(catalog, params);
  const categorySlug = params.get("category");
  const collection = params.get("collection");
  const activeCategoryName = categorySlug
    ? categories.find((c) => c.slug === categorySlug)?.name
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 text-[11px] text-[#d9a760] font-semibold tracking-[0.18em] uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Full Product Catalog</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6]">
          {activeCategoryName || (collection === "bestsellers" ? "Bestsellers" : collection === "new" ? "New Arrivals" : "All Formulations & Supplements")}
        </h1>
        <p className="text-sm text-[#b8afa2] mt-2 max-w-2xl leading-relaxed">
          Explore our complete lineup of clean proteins, micronized strength enhancers, unadulterated pre-workouts, and pure Himalayan wellness tonics.
        </p>
      </div>

      {/* Filter and Sorting Toolbar */}
      <FilterBar categories={categories} totalProducts={products.length} />

      {/* Product Grid or Empty State */}
      {products.length === 0 ? (
        <div className="atelier-card rounded-3xl p-12 text-center max-w-lg mx-auto my-12">
          <div className="w-16 h-16 rounded-full bg-[#1b1815] border border-white/[0.08] text-[#d9a760] flex items-center justify-center mx-auto mb-4">
            <PackageX className="w-8 h-8 stroke-1" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-[#f5efe6] mb-2">
            No supplements matched your criteria
          </h2>
          <p className="text-xs text-[#b8afa2] mb-6 leading-relaxed">
            Try adjusting your search keywords, clearing selected category filters, or toggling off the in-stock restriction.
          </p>
          <button
            type="button"
            onClick={() => window.history.pushState(null, "", "/products")}
            className="inline-block px-6 py-2.5 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p, index) => (
            <ProductCard key={p.id} product={p} eager={index === 0} />
          ))}
        </div>
      )}
    </div>
  );
}
