"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export interface ProductCardProps {
  eager?: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    subtitle?: string | null;
    basePrice: number;
    compareAtPrice?: number | null;
    packageSize?: string | null;
    isFeatured?: boolean;
    isBestseller?: boolean;
    isNewArrival?: boolean;
    category?: { name: string; slug: string };
    images: { url: string; altText?: string | null }[];
    variants?: { stock: number }[];
    reviews?: { rating: number }[];
  };
}

export function ProductCard({ product, eager = false }: ProductCardProps) {
  const primaryImage = product.images[0]?.url || "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80";
  const hoverImage = product.images[1]?.url || primaryImage;

  // Calculate review score
  const reviews = product.reviews || [];
  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  // Stock check across variants
  const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
  const isOutOfStock = totalStock <= 0;

  // Savings calculation
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.basePrice) / product.compareAtPrice!) * 100)
    : 0;

  return (
    <div className="group relative atelier-card rounded-2xl overflow-hidden card-hover-lift flex flex-col">
      {/* Badges Overlay */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {isOutOfStock ? (
          <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-[#0a0908]/85 backdrop-blur-md text-[#b8afa2] border border-white/15 rounded-lg">
            Out of Stock
          </span>
        ) : (
          <>
            {product.isBestseller && (
              <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-[#0a0908]/85 backdrop-blur-md text-[#e7be82] border border-[#d9a760]/35 rounded-lg flex items-center space-x-1">
                <span>Bestseller</span>
              </span>
            )}
            {product.isNewArrival && (
              <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-[#d9a760] text-[#110e0a] rounded-lg shadow-xs animate-badge-glow">
                ★ New
              </span>
            )}
            {hasDiscount && (
              <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-emerald-500/90 text-[#07150f] rounded-lg shadow-xs">
                Save {discountPercent}%
              </span>
            )}
          </>
        )}
      </div>

      {/* Image Container with Link */}
      <Link href={`/products/${product.slug}`} className="relative block aspect-square bg-[#181512] overflow-hidden">
        <Image
          src={primaryImage}
          loading={eager ? "eager" : "lazy"}
          unoptimized={primaryImage.startsWith("data:")}
          alt={product.images[0]?.altText || product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {hoverImage !== primaryImage && (
          <Image
            src={hoverImage}
            unoptimized={hoverImage.startsWith("data:")}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#13110f]/75 to-transparent pointer-events-none" />
      </Link>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-[#7d7468] mb-1.5">
            <span className="uppercase tracking-[0.12em] font-semibold text-[10px] text-[#d9a760]">
              {product.category?.name || "Pure Supplement"}
            </span>
            <div className="flex items-center space-x-1">
              <Star className="w-3.5 h-3.5 fill-[#d9a760] text-[#d9a760]" />
              <span className="font-semibold text-[#f5efe6] text-[11px]">{avgRating}</span>
              <span className="text-[10px] text-[#7d7468]">({reviews.length})</span>
            </div>
          </div>

          {/* Product Title */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
            <h3 className="font-serif text-base font-semibold text-[#f5efe6] group-hover:text-[#e7be82] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Subtitle / Package size */}
          <p className="text-xs text-[#b8afa2] mt-1 line-clamp-2 min-h-[32px] leading-relaxed">
            {product.subtitle || product.packageSize || "Cold-processed formulation for clean athletic performance."}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center justify-between">
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="font-serif text-lg font-bold text-[#e7be82]">
                {formatPrice(product.basePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#7d7468] line-through">
                  {formatPrice(product.compareAtPrice!)}
                </span>
              )}
            </div>
            {product.packageSize && (
              <span className="text-[10px] text-[#7d7468] block">
                {product.packageSize.split("/")[0]}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="relative z-10 px-3.5 py-1.5 bg-white/[0.06] text-[#f5efe6] border border-white/[0.10] hover:bg-[#d9a760] hover:text-[#110e0a] hover:border-[#d9a760] rounded-lg text-xs font-semibold btn-shimmer btn-press transition-all duration-200"
          >
            Select Options
          </Link>
        </div>
      </div>
    </div>
  );
}
