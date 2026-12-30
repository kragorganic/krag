"use client";

import { useSearchParams } from "next/navigation";
import { Filter, SlidersHorizontal, X } from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface FilterBarProps {
  categories: CategoryOption[];
  totalProducts: number;
}

export function FilterBar({ categories, totalProducts }: FilterBarProps) {
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentSort = searchParams.get("sort") || "featured";
  const currentInStock = searchParams.get("inStock") === "true";
  const currentQuery = searchParams.get("q") || "";

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page"); // Reset page on filter change
    window.history.pushState(null, "", params.size ? `/products?${params}` : "/products");
  };

  const clearAllFilters = () => {
    window.history.pushState(null, "", "/products");
  };

  const hasActiveFilters = searchParams.has("collection") || currentCategory || currentInStock || currentQuery || currentSort !== "featured";

  return (
    <div className="atelier-card rounded-2xl p-4 sm:p-5 mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateFilter("category", null)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              !currentCategory
                ? "bg-[#d9a760] text-[#110e0a]"
                : "bg-white/[0.04] text-[#b8afa2] border border-white/[0.10] hover:bg-white/[0.08] hover:text-[#f5efe6]"
            }`}
          >
            All Categories
          </button>

          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => updateFilter("category", c.slug)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                currentCategory === c.slug
                  ? "bg-[#d9a760] text-[#110e0a]"
                  : "bg-white/[0.04] text-[#b8afa2] border border-white/[0.10] hover:bg-white/[0.08] hover:text-[#f5efe6]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Sort & In-Stock Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* In-Stock Toggle */}
          <label className="flex items-center space-x-2 text-xs font-medium text-[#b8afa2] cursor-pointer bg-white/[0.04] px-3 py-1.5 border border-white/[0.10] rounded-xl hover:bg-white/[0.07]">
            <input
              type="checkbox"
              checked={currentInStock}
              onChange={(e) => updateFilter("inStock", e.target.checked ? "true" : null)}
              className="rounded accent-[#d9a760]"
            />
            <span>In Stock Only</span>
          </label>

          {/* Sort Selector */}
          <div className="flex items-center space-x-1.5 text-xs text-[#7d7468]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#d9a760]" />
            <select
              aria-label="Sort products"
              value={currentSort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="atelier-input text-xs font-medium rounded-xl px-3 py-1.5"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Formulations</option>
            </select>
          </div>

          {/* Clear button if active */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="flex items-center space-x-1 text-xs text-rose-400 hover:text-rose-300 font-semibold px-2 py-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Summary Bar */}
      <div className="mt-3.5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#7d7468]">
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-[#d9a760]" />
          <span aria-live="polite">
            Showing <strong className="text-[#f5efe6]">{totalProducts}</strong> products
            {currentQuery && (
              <>
                {" "}for query &ldquo;<strong className="text-[#e7be82]">{currentQuery}</strong>&rdquo;
              </>
            )}
          </span>
        </div>
        {currentCategory && (
          <span className="text-[11px] text-[#e7be82] font-medium">
            Category: {categories.find((c) => c.slug === currentCategory)?.name}
          </span>
        )}
      </div>
    </div>
  );
}
