"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    itemCount,
    subtotal,
    discount,
    discountAmount,
    shippingFee,
    total,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    removeItem,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCartDrawerOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", close);
    };
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  const freeShippingThreshold = 3500;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    setIsApplyingPromo(true);
    setPromoMessage(null);
    const result = await applyPromoCode(promoInput.trim());
    setIsApplyingPromo(false);

    if (result.success) {
      setPromoMessage({ text: result.message, isError: false });
      setPromoInput("");
    } else {
      setPromoMessage({ text: result.message, isError: true });
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartDrawerOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={() => setIsCartDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#110f0d] border-l border-white/[0.10] shadow-2xl flex flex-col animate-slide-in-right">
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between bg-[#151210]">
            <div className="flex items-center space-x-2.5">
              <ShoppingBag className="w-5 h-5 text-[#d9a760]" />
              <h2 className="font-serif text-lg font-bold text-[#f5efe6]">
                Your Cart ({itemCount})
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close shopping cart"
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-1.5 text-[#7d7468] hover:text-[#f5efe6] rounded-full hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="px-6 py-3.5 bg-[#181512] border-b border-white/[0.08] text-xs">
            {amountToFreeShipping > 0 ? (
              <p className="text-[#b8afa2] font-medium mb-2">
                Add <span className="font-bold text-[#e7be82]">{formatPrice(amountToFreeShipping)}</span> more for <strong className="text-[#f5efe6]">Free Delivery</strong>
              </p>
            ) : (
              <p className="text-emerald-400 font-semibold mb-2 flex items-center space-x-1.5">
                <span>🎉</span>
                <span>You unlocked Free Domestic Delivery!</span>
              </p>
            )}
            <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#a9783b] to-[#e7be82] h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List or Empty State */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-white/[0.08]">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[#1b1815] border border-white/[0.08] flex items-center justify-center text-[#d9a760] mb-4">
                  <ShoppingBag className="w-7 h-7 stroke-1" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-1">
                  Your cart is empty
                </h3>
                <p className="text-xs text-[#7d7468] max-w-xs mb-6 leading-relaxed">
                  Discover our pure botanical proteins, micronized creatine, and natural supplements.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    router.push("/products");
                  }}
                  className="px-6 py-2.5 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
                >
                  Explore Products
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.variantId} className="py-4 flex space-x-4">
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#1a1714] border border-white/[0.08] flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={() => setIsCartDrawerOpen(false)}
                          className="font-medium text-sm text-[#f5efe6] hover:text-[#e7be82] line-clamp-1 transition-colors"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="text-[#7d7468] hover:text-rose-400 p-1 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-[#7d7468] mt-0.5">
                        {item.variantName}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-white/[0.10] rounded-lg bg-[#181512]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1.5 text-[#b8afa2] hover:text-[#f5efe6]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-[#f5efe6]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 text-[#b8afa2] hover:text-[#f5efe6] disabled:opacity-30"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line Item Price */}
                      <div className="text-right">
                        <span className="text-sm font-semibold text-[#e7be82]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-[#7d7468]">
                            {formatPrice(item.price)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Actions */}
          {items.length > 0 && (
            <div className="p-6 border-t border-white/[0.08] bg-[#151210] space-y-4">
              {/* Promo Code Input */}
              {discount ? (
                <div className="flex items-center justify-between p-2.5 bg-[#d9a760]/10 border border-[#d9a760]/30 rounded-xl text-xs">
                  <div className="flex items-center space-x-2 text-[#e7be82] font-medium">
                    <Tag className="w-3.5 h-3.5 text-[#d9a760]" />
                    <span>Promo: <strong>{discount.code}</strong> (-{formatPrice(discountAmount)})</span>
                  </div>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <form onSubmit={handleApplyPromo} className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Coupon code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 text-xs atelier-input rounded-lg"
                    />
                    <button
                      type="submit"
                      disabled={isApplyingPromo || !promoInput.trim()}
                      className="px-3.5 py-2 bg-[#231f1b] border border-white/[0.12] text-[#f5efe6] text-xs font-semibold rounded-lg hover:border-[#d9a760]/50 disabled:opacity-50 transition-colors"
                    >
                      {isApplyingPromo ? "..." : "Apply"}
                    </button>
                  </form>
                  {promoMessage && (
                    <p
                      className={`text-[11px] mt-1 ${
                        promoMessage.isError ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {promoMessage.text}
                    </p>
                  )}
                </div>
              )}

              {/* Order Calculations */}
              <div className="space-y-1.5 text-xs text-[#b8afa2]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#f5efe6]">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-medium">
                    <span>Discount</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {shippingFee === 0 ? (
                      <strong className="text-emerald-400">FREE</strong>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                <div className="border-t border-white/[0.08] pt-2.5 flex justify-between text-sm font-bold text-[#f5efe6]">
                  <span>Estimated Total</span>
                  <span className="font-serif text-base text-[#e7be82]">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="w-full py-3.5 bg-[#d9a760] text-[#110e0a] font-bold text-sm rounded-xl hover:bg-[#e7be82] transition-all flex items-center justify-center space-x-2 shadow-[0_8px_24px_rgba(217,167,96,0.25)] btn-shimmer btn-press"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  href="/cart"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="block w-full py-2 text-center text-xs text-[#7d7468] hover:text-[#f5efe6] font-medium transition-colors"
                >
                  View Full Cart Page
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
