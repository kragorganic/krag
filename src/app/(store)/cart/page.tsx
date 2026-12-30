"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Tag } from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    itemCount,
    subtotal,
    discount,
    discountAmount,
    shippingFee,
    total,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoStatus, setPromoStatus] = useState<{ message: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const freeShippingThreshold = 3500;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    setIsApplying(true);
    setPromoStatus(null);
    const res = await applyPromoCode(promoCodeInput.trim());
    setIsApplying(false);

    if (res.success) {
      setPromoStatus({ message: res.message, isError: false });
      setPromoCodeInput("");
    } else {
      setPromoStatus({ message: res.message, isError: true });
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto atelier-card rounded-3xl p-10">
          <div className="w-16 h-16 rounded-full bg-[#1b1815] border border-white/[0.08] text-[#d9a760] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 stroke-1" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#f5efe6] mb-2">
            Your Cart is Empty
          </h1>
          <p className="text-xs text-[#b8afa2] mb-6 leading-relaxed">
            Your shopping cart currently has no supplements. Browse our clean protein powders, micronized creatine, and natural wellness products.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
          >
            <span>Explore All Formulations</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6]">Shopping Cart</h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Review your chosen supplements before proceeding to secure checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 atelier-card rounded-2xl overflow-hidden">
          {/* Free Shipping Alert Bar */}
          <div className="p-4 bg-[#181512] border-b border-white/[0.08] text-xs">
            {remainingForFreeShipping > 0 ? (
              <p className="text-[#b8afa2] font-medium mb-2">
                Add <strong className="font-bold text-[#e7be82]">{formatPrice(remainingForFreeShipping)}</strong> more to qualify for <strong className="text-[#f5efe6]">Free Delivery</strong>
              </p>
            ) : (
              <p className="text-emerald-400 font-semibold mb-2">
                🎉 Congratulations! Your order qualifies for Free Domestic Delivery across Nepal.
              </p>
            )}
            <div className="w-full bg-white/[0.08] rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#a9783b] to-[#e7be82] h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {items.map((item) => (
              <div key={item.variantId} className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#181512] border border-white/[0.08] flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-serif text-base font-semibold text-[#f5efe6] hover:text-[#e7be82] transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#7d7468] mt-0.5">{item.variantName}</p>
                    <p className="text-xs font-semibold text-[#e7be82] mt-1 sm:hidden">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto sm:space-x-8">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-white/[0.12] rounded-lg bg-[#0d0c0a]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="p-1.5 text-[#b8afa2] hover:text-[#f5efe6]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold text-[#f5efe6] min-w-[28px] text-center">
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

                  {/* Line Total */}
                  <div className="hidden sm:block text-right min-w-[100px]">
                    <div className="font-serif text-base font-bold text-[#e7be82]">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                    {item.quantity > 1 && (
                      <div className="text-[10px] text-[#7d7468]">
                        {formatPrice(item.price)} each
                      </div>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    className="p-2 text-[#7d7468] hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-[#0e0c0a] border-t border-white/[0.08] flex justify-between items-center text-xs">
            <Link
              href="/products"
              className="text-[#d9a760] hover:text-[#e7be82] font-semibold"
            >
              &larr; Continue Shopping
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="text-rose-400 hover:text-rose-300 font-medium"
            >
              Clear Entire Cart
            </button>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4 atelier-card rounded-2xl p-6 space-y-6">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
            Order Summary
          </h2>

          {/* Promo code form */}
          <div>
            <label className="block text-xs font-semibold text-[#f5efe6] mb-1.5">
              Have a Coupon Code?
            </label>
            {discount ? (
              <div className="flex items-center justify-between p-2.5 bg-[#d9a760]/10 border border-[#d9a760]/30 rounded-xl text-xs">
                <div className="flex items-center space-x-2 text-[#e7be82] font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Coupon: <strong>{discount.code}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={removePromoCode}
                  className="text-xs text-rose-400 font-semibold hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Promo code"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 text-xs atelier-input rounded-lg"
                />
                <button
                  type="submit"
                  disabled={isApplying || !promoCodeInput.trim()}
                  className="px-4 py-2 bg-[#231f1b] border border-white/[0.12] text-[#f5efe6] text-xs font-semibold rounded-lg hover:border-[#d9a760]/50 disabled:opacity-50"
                >
                  {isApplying ? "..." : "Apply"}
                </button>
              </form>
            )}
            {promoStatus && (
              <p
                className={`text-[11px] mt-1.5 ${
                  promoStatus.isError ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {promoStatus.message}
              </p>
            )}
          </div>

          {/* Line by line breakdown */}
          <div className="space-y-2 text-xs text-[#b8afa2] border-t border-white/[0.08] pt-4">
            <div className="flex justify-between">
              <span>Items Subtotal ({itemCount})</span>
              <span className="font-semibold text-[#f5efe6]">{formatPrice(subtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Promotional Discount</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Estimated Delivery (Nepal)</span>
              <span>
                {shippingFee === 0 ? (
                  <strong className="text-emerald-400">FREE</strong>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Sales Tax / VAT</span>
              <span>Included</span>
            </div>

            <div className="border-t border-white/[0.08] pt-3 flex justify-between text-base font-bold text-[#f5efe6]">
              <span>Final Total</span>
              <span className="font-serif text-xl text-[#e7be82]">{formatPrice(total)}</span>
            </div>
          </div>

          {/* Checkout CTA */}
          <button
            type="button"
            onClick={() => router.push("/checkout")}
            className="w-full py-3.5 bg-[#d9a760] hover:bg-[#e7be82] text-[#110e0a] font-bold text-sm rounded-xl transition-all shadow-[0_10px_28px_rgba(217,167,96,0.25)] flex items-center justify-center space-x-2 btn-shimmer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 text-center text-[11px] text-[#7d7468] flex items-center justify-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-[#d9a760]" />
            <span>Choose a payment method at checkout.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
