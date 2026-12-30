"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Check,
  ShieldCheck,
  Truck,
  Leaf,
  Plus,
  Minus,
  ShoppingBag,
  Info,
  AlertCircle,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/features/cart/CartContext";
import { ProductCard } from "@/components/catalog/ProductCard";

interface Variant {
  id: string;
  name: string;
  flavor?: string | null;
  weight?: string | null;
  sku: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
}

interface Review {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string | Date;
}

interface ProductViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  relatedProducts: any[];
}

export function ProductView({ product, relatedProducts }: ProductViewProps) {
  const { addItem } = useCart();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants.find((v: Variant) => v.stock > 0)?.id || product.variants[0]?.id || ""
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"overview" | "ingredients" | "usage" | "reviews">("overview");
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  // Review submission state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState("");
  const [reviewErrorMsg, setReviewErrorMsg] = useState("");
  const [reviewsList, setReviewsList] = useState<Review[]>(product.reviews || []);

  const variants: Variant[] = product.variants || [];
  const activeVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

  const currentPrice = activeVariant?.price ?? product.basePrice;
  const comparePrice = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const currentStock = activeVariant?.stock ?? 0;
  const isOutOfStock = currentStock <= 0;
  const isLowStock = currentStock > 0 && currentStock <= 5;

  const images = product.images.length > 0 ? product.images : [{ url: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=1000&q=80" }];
  const currentImage = images[selectedImageIndex]?.url || images[0].url;

  const handleAddToCart = () => {
    if (!activeVariant || isOutOfStock) return;

    addItem(
      {
        variantId: activeVariant.id,
        productId: product.id,
        productSlug: product.slug,
        name: product.name,
        variantName: activeVariant.name,
        flavor: activeVariant.flavor,
        weight: activeVariant.weight,
        sku: activeVariant.sku,
        price: activeVariant.price,
        compareAtPrice: activeVariant.compareAtPrice,
        image: currentImage,
        maxStock: activeVariant.stock,
      },
      quantity
    );

    setIsAddedSuccess(true);
    setTimeout(() => setIsAddedSuccess(false), 2500);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || !reviewAuthor.trim()) return;

    setIsSubmittingReview(true);
    setReviewSuccessMsg("");
    setReviewErrorMsg("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
          authorName: reviewAuthor,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setReviewSuccessMsg("Thank you! Your review has been submitted.");
        setReviewsList((prev) => [data.review, ...prev]);
        setReviewAuthor("");
        setReviewTitle("");
        setReviewComment("");
      } else {
        setReviewErrorMsg(data.message || "Failed to submit review.");
      }
    } catch {
      setReviewErrorMsg("Error submitting review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const avgRating = reviewsList.length > 0
    ? (reviewsList.reduce((acc, r) => acc + r.rating, 0) / reviewsList.length).toFixed(1)
    : "—";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb Navigation */}
      <nav className="text-xs text-[#7d7468] flex items-center space-x-2">
        <Link href="/" className="hover:text-[#e7be82] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#e7be82] transition-colors">Supplements</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-[#e7be82] transition-colors">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#f5efe6] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section: Gallery + Purchasing Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 space-y-4 animate-fade-in-up">
          <div className="relative aspect-square atelier-card rounded-3xl overflow-hidden group">
            <Image
              src={currentImage}
              alt={product.name}
              fill
              priority
              unoptimized={currentImage.startsWith("data:")}
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {comparePrice && comparePrice > currentPrice && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-emerald-500 text-[#07150f] text-xs font-bold rounded-lg uppercase tracking-wider shadow-sm animate-badge-glow">
                Save {Math.round(((comparePrice - currentPrice) / comparePrice) * 100)}%
              </span>
            )}
          </div>

          {/* Thumbnails Row */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img: { url: string; altText?: string }, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 bg-[#181512] flex-shrink-0 transition-all ${
                    selectedImageIndex === idx
                      ? "border-[#d9a760] ring-2 ring-[#d9a760]/25 scale-105 shadow-xs"
                      : "border-white/[0.10] hover:border-white/30"
                  }`}
                >
                  <Image
                    src={img.url}
                    unoptimized={img.url.startsWith("data:")}
                    alt={img.altText || `${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Rating, Variant Selector, Stock, Add to Cart */}
        <div className="lg:col-span-5 space-y-6 animate-fade-in-up animation-delay-100">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
              {product.category?.name || "Pure Formulation"}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#f5efe6] mt-1.5">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-xs sm:text-sm text-[#b8afa2] mt-2 leading-relaxed">
                {product.subtitle}
              </p>
            )}

            {/* Rating Stars Summary */}
            <div className="flex items-center space-x-2 mt-3.5">
              <div className="flex text-[#d9a760]">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(Number(avgRating))
                        ? "fill-[#d9a760] text-[#d9a760]"
                        : "text-white/15"
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-xs text-[#f5efe6]">{avgRating}</span>
              <span className="text-xs text-[#7d7468]">
                ({reviewsList.length} reviews)
              </span>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="p-4 atelier-card rounded-2xl flex items-baseline space-x-3">
            <span className="font-serif text-3xl font-bold text-[#e7be82]">
              {formatPrice(currentPrice)}
            </span>
            {comparePrice && comparePrice > currentPrice && (
              <span className="text-sm text-[#7d7468] line-through">
                {formatPrice(comparePrice)}
              </span>
            )}
            <span className="text-xs text-[#b8afa2] ml-auto">
              Taxes included | Free shipping &gt; Rs. 3,500
            </span>
          </div>

          {/* Variant Selector (Flavor / Size / Weight) */}
          {variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold text-[#f5efe6]">
                <span>Choose Option / Flavor &amp; Weight:</span>
                <span className="text-[#d9a760]">{activeVariant?.name}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {variants.map((v) => {
                  const isSelected = v.id === selectedVariantId;
                  const isVarOutOfStock = v.stock <= 0;

                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all text-xs flex flex-col justify-between ${
                        isSelected
                          ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/60"
                          : "border-white/[0.10] bg-[#141210] hover:bg-[#1b1815]"
                      }`}
                    >
                      <div className="font-semibold text-[#f5efe6] flex items-center justify-between">
                        <span>{v.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#d9a760]" />}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[#b8afa2]">
                        <span>{formatPrice(v.price)}</span>
                        {isVarOutOfStock ? (
                          <span className="text-rose-400 font-bold text-[10px]">Sold Out</span>
                        ) : v.stock <= 5 ? (
                          <span className="text-amber-300 font-medium text-[10px]">{v.stock} left</span>
                        ) : (
                          <span className="text-emerald-400 font-medium text-[10px]">In Stock</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock Indicator */}
          <div className="flex items-center space-x-2 text-xs">
            {isOutOfStock ? (
              <span className="flex items-center space-x-1.5 text-rose-400 font-semibold">
                <AlertCircle className="w-4 h-4" />
                <span>Currently out of stock. Check back shortly.</span>
              </span>
            ) : isLowStock ? (
              <span className="flex items-center space-x-1.5 text-amber-300 font-semibold">
                <AlertCircle className="w-4 h-4" />
                <span>Low stock: Only {currentStock} units remaining in this batch</span>
              </span>
            ) : (
              <span className="flex items-center space-x-1.5 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>In Stock — Fresh batch ready to ship immediately</span>
              </span>
            )}
          </div>

          {/* Quantity Stepper & Add to Cart Button */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              {/* Stepper */}
              <div className="flex items-center border border-white/[0.12] rounded-xl bg-[#141210] px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="p-2 text-[#b8afa2] hover:text-[#f5efe6] disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 font-semibold text-sm text-[#f5efe6] min-w-[28px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  disabled={quantity >= currentStock || isOutOfStock}
                  className="p-2 text-[#b8afa2] hover:text-[#f5efe6] disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart CTA */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 py-3.5 bg-[#d9a760] hover:bg-[#e7be82] text-[#110e0a] font-bold text-sm rounded-xl transition-all shadow-[0_10px_28px_rgba(217,167,96,0.25)] flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group btn-shimmer btn-press"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {isOutOfStock ? "Out of Stock" : `Add to Cart • ${formatPrice(currentPrice * quantity)}`}
                </span>
              </button>
            </div>

            {isAddedSuccess && (
              <div className="p-3 bg-emerald-500/12 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 font-semibold flex items-center space-x-2 animate-fade-in">
                <Check className="w-4 h-4" />
                <span>Added to your cart! Review drawer or proceed to checkout.</span>
              </div>
            )}
          </div>

          {/* Value Props & Shipping Notice */}
          <div className="p-4 atelier-card rounded-2xl space-y-2.5 text-xs text-[#b8afa2]">
            <div className="flex items-center space-x-2.5">
              <Truck className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
              <span>Reliable domestic delivery across all 7 provinces of Nepal</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
              <span>Cash on delivery available</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Leaf className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
              <span>Pure organic botanical ingredients &amp; zero undisclosed fillers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section: Overview, Clean Ingredients, Usage & Directions, Customer Reviews */}
      <div className="atelier-card rounded-3xl overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-white/[0.08] bg-[#0e0c0a] overflow-x-auto text-xs sm:text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "overview"
                ? "border-[#d9a760] text-[#e7be82] bg-[#141210]"
                : "border-transparent text-[#7d7468] hover:text-[#f5efe6]"
            }`}
          >
            Overview &amp; Benefits
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ingredients")}
            className={`px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "ingredients"
                ? "border-[#d9a760] text-[#e7be82] bg-[#141210]"
                : "border-transparent text-[#7d7468] hover:text-[#f5efe6]"
            }`}
          >
            Ingredients &amp; Sourcing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("usage")}
            className={`px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "usage"
                ? "border-[#d9a760] text-[#e7be82] bg-[#141210]"
                : "border-transparent text-[#7d7468] hover:text-[#f5efe6]"
            }`}
          >
            Usage &amp; Nutrition
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "reviews"
                ? "border-[#d9a760] text-[#e7be82] bg-[#141210]"
                : "border-transparent text-[#7d7468] hover:text-[#f5efe6]"
            }`}
          >
            Verified Reviews ({reviewsList.length})
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="p-6 sm:p-8">
          {activeTab === "overview" && (
            <div className="space-y-4 max-w-3xl">
              <h3 className="font-serif text-xl font-semibold text-[#f5efe6]">
                Formulation Architecture
              </h3>
              <p className="text-sm text-[#b8afa2] leading-relaxed">
                {product.description}
              </p>
              {product.packageSize && (
                <div className="mt-4 p-3.5 bg-[#1b1815] border border-white/[0.08] rounded-xl text-xs text-[#f5efe6] inline-block">
                  <strong className="text-[#d9a760]">Standard Package Sizing:</strong> {product.packageSize}
                </div>
              )}
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="space-y-4 max-w-3xl">
              <h3 className="font-serif text-xl font-semibold text-[#f5efe6]">
                Full Ingredient Transparency
              </h3>
              <p className="text-sm text-[#b8afa2] leading-relaxed bg-[#0e0c0a] p-4 rounded-xl border border-white/[0.08]">
                {product.ingredients || "See the product label for the ingredient list."}
              </p>

              {product.allergens && (
                <div className="p-4 bg-[#d9a760]/10 border border-[#d9a760]/30 rounded-xl text-xs text-[#e7be82] flex items-start space-x-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#d9a760]" />
                  <div>
                    <strong>Allergen &amp; Verification Notice:</strong>
                    <p className="mt-0.5 text-[#b8afa2]">{product.allergens}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "usage" && (
            <div className="space-y-4 max-w-3xl">
              <h3 className="font-serif text-xl font-semibold text-[#f5efe6]">
                Recommended Directions
              </h3>
              <p className="text-sm text-[#b8afa2] leading-relaxed">
                {product.suggestedUsage || "Consume according to the labeled serving size with cold water or fresh smoothie."}
              </p>

              {/* Strict Disclaimer per instructions */}
              <div className="p-4 bg-[#0e0c0a] border border-white/[0.08] rounded-xl text-xs text-[#7d7468] space-y-1">
                <p className="font-semibold text-[#f5efe6]">
                  Regulatory &amp; Verification Disclosure
                </p>
                <p>
                  Nutrition information is provisional. Follow the directions on the product label. Never exceed labeled dosages.
                </p>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-8">
              {/* Existing Reviews */}
              <div className="space-y-4">
                <h3 className="font-serif text-xl font-semibold text-[#f5efe6]">
                  Customer Experiences
                </h3>

                <div className="divide-y divide-white/[0.08]">
                  {reviewsList.map((rev) => (
                    <div key={rev.id} className="py-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-xs text-[#f5efe6]">
                            {rev.authorName}
                          </span>
                          {rev.isVerifiedPurchase && (
                            <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 rounded">
                              Verified Purchaser
                            </span>
                          )}
                        </div>
                        <div className="flex text-[#d9a760]">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className="text-xs">
                              {i < rev.rating ? "★" : "☆"}
                            </span>
                          ))}
                        </div>
                      </div>
                      {rev.title && (
                        <p className="font-semibold text-xs text-[#e7be82]">{rev.title}</p>
                      )}
                      <p className="text-xs text-[#b8afa2] leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Review Form */}
              <div className="p-6 bg-[#0e0c0a] border border-white/[0.08] rounded-2xl max-w-xl">
                <h4 className="font-serif text-base font-semibold text-[#f5efe6] mb-1">
                  Share Your Experience
                </h4>
                <p className="text-xs text-[#7d7468] mb-4">
                  Help fellow athletes understand how this formulation performs for you.
                </p>

                <form onSubmit={handleSubmitReview} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-[#f5efe6] mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="e.g. Maya Shrestha"
                      className="w-full px-3 py-2 atelier-input rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#f5efe6] mb-1">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="px-3 py-2 atelier-input rounded-lg"
                    >
                      <option value={5}>5 Stars - Outstanding</option>
                      <option value={4}>4 Stars - Very Good</option>
                      <option value={3}>3 Stars - Average</option>
                      <option value={2}>2 Stars - Below Expectations</option>
                      <option value={1}>1 Star - Poor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#f5efe6] mb-1">Headline (Optional)</label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="e.g. Great solubility and clean flavor"
                      className="w-full px-3 py-2 atelier-input rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#f5efe6] mb-1">Your Comments</label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write your review here..."
                      className="w-full px-3 py-2 atelier-input rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-5 py-2.5 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] disabled:opacity-50 transition-colors"
                  >
                    {isSubmittingReview ? "Submitting..." : "Submit Review"}
                  </button>

                  {reviewSuccessMsg && (
                    <p className="text-emerald-400 font-semibold">{reviewSuccessMsg}</p>
                  )}
                  {reviewErrorMsg && (
                    <p className="text-rose-400 font-semibold">{reviewErrorMsg}</p>
                  )}
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
                Complementary Formulations
              </span>
              <h2 className="font-serif text-2xl font-semibold text-[#f5efe6] mt-1">
                Frequently Paired With
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-[#d9a760] hover:text-[#e7be82] hover:underline"
            >
              View all products
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
