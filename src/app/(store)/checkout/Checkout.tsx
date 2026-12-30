"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  Lock,
  ArrowRight,
  AlertCircle,
  Tag,
  Wallet,
} from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
import { useAuth } from "@/features/auth/AuthContext";
import { formatPrice } from "@/lib/utils";

export default function CheckoutContent({ methods }: { methods: { ESEWA: boolean; KHALTI: boolean } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const { items, subtotal, discount, discountAmount, clearCart } = useCart();
  const { user } = useAuth();

  // Contact & Delivery State
  const [email, setEmail] = useState(user?.email ?? "");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("Kathmandu");
  const [state, setState] = useState("Bagmati Province");
  const [postalCode, setPostalCode] = useState("44600");
  const [country] = useState("Nepal");

  // Shipping & Payment Method
  const [shippingMethod, setShippingMethod] = useState<"STANDARD" | "EXPRESS">("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState<"ESEWA" | "KHALTI" | "COD">("COD");
  const [orderNotes, setOrderNotes] = useState("");

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError ? "Payment could not be confirmed. Check your order status before retrying." : null
  );

  // Pre-fill user profile if logged in
  useEffect(() => {
    if (user) {
      // Fetch saved address if available
      fetch("/api/account/profile")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.profile?.addresses?.length > 0) {
            const def = data.profile.addresses.find((a: { isDefaultShipping: boolean }) => a.isDefaultShipping) || data.profile.addresses[0];
            if (def) {
              setAddressLine1(def.addressLine1);
              setAddressLine2(def.addressLine2 || "");
              setCity(def.city);
              setState(def.state);
              setPostalCode(def.postalCode);
              setPhone(def.phone);
            }
          }
        })
        .catch(() => {});
    }
  }, [user]);

  // Shipping calculation
  const freeThreshold = 3500;
  let shippingTotal = 0;
  if (subtotal < freeThreshold) {
    shippingTotal = shippingMethod === "EXPRESS" ? 300 : 150;
  } else if (shippingMethod === "EXPRESS") {
    shippingTotal = 150; // Discounted express
  }

  const finalTotal = Math.max(0, subtotal - discountAmount + shippingTotal);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMessage("Your cart is empty. Please add products before checking out.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const orderPayload = {
        email,
        name,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        country,
        shippingMethod,
        paymentMethod,
        promoCode: discount?.code,
        orderNotes,
        items: items.map((i) => ({
          productVariantId: i.variantId,
          quantity: i.quantity,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsSubmitting(false);
        setErrorMessage(data.message || "Failed to place order. Please review your details.");
        return;
      }

      // Order created successfully in DB with inventory decremented
      const payment = data.payment;

      // Handle Cash on Delivery
      if (paymentMethod === "COD") {
        clearCart();
        router.push(`/checkout/success?orderNumber=${data.orderNumber}&method=cod`);
        return;
      }

      // Verify payment initiation succeeded
      if (!payment || !payment.success) {
        setIsSubmitting(false);
        setErrorMessage(payment?.message || "Payment initiation failed with gateway. Please try another method or Cash on Delivery.");
        return;
      }

      // Handle eSewa form post (cart will be cleared upon successful verification on /checkout/success)
      if (paymentMethod === "ESEWA" && payment.formActionUrl && payment.formData) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = payment.formActionUrl;

        for (const [key, val] of Object.entries(payment.formData)) {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = val as string;
          form.appendChild(input);
        }

        document.body.appendChild(form);
        form.submit();
        return;
      }

      // Handle Khalti or external redirects
      if (payment.redirectUrl) {
        window.location.href = payment.redirectUrl;
        return;
      }

      // Final fallback
      setIsSubmitting(false);
      setErrorMessage("Unable to redirect to payment gateway. Please contact support.");
    } catch (err: unknown) {
      console.error("Checkout submission error:", err);
      setIsSubmitting(false);
      setErrorMessage("Network error processing your order. Please check your connection.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="atelier-card rounded-3xl p-10 max-w-md mx-auto">
          <h1 className="font-serif text-2xl font-semibold text-[#f5efe6] mb-3">Your cart is currently empty</h1>
          <p className="text-xs text-[#b8afa2] mb-6">Add products to your cart to begin checkout.</p>
          <Link
            href="/products"
            className="inline-block px-6 py-2.5 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82]"
          >
            Browse Supplements
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Checkout Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#f5efe6]">Secure Checkout</h1>
          <p className="text-xs text-[#b8afa2] mt-1">
            Complete your order with verified payment and nationwide delivery.
          </p>
        </div>
        <div className="flex items-center space-x-1.5 text-xs text-[#e7be82] font-semibold bg-[#d9a760]/12 border border-[#d9a760]/30 px-3.5 py-1.5 rounded-full">
          <Lock className="w-3.5 h-3.5 text-[#d9a760]" />
          <span>256-Bit Encrypted</span>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-500/12 border border-rose-500/30 rounded-2xl text-xs text-rose-300 flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Order Verification Error</p>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmitOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Checkout Fields */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Contact Information */}
            <div className="atelier-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">
                  1. Contact Information
                </h2>
                {!user && (
                  <Link href="/login" className="text-xs text-[#d9a760] font-semibold hover:underline">
                    Already have an account? Sign in
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Siddhartha Thapa"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. siddhartha@example.com"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">
                    Mobile Phone Number (For Courier Contact) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +977 9841234567"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* 2. Delivery Address */}
            <div className="atelier-card rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
                2. Domestic Delivery Address (Nepal)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">
                    Street Address / House / Ward *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="e.g. House 42, Shanti Marga, Baluwatar"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">
                    Apartment / Suite / Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="e.g. Near Russian Embassy"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">City / Municipality *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Kathmandu"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">Province / State *</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  >
                    <option value="Bagmati Province">Bagmati Province (Kathmandu Valley)</option>
                    <option value="Gandaki Province">Gandaki Province (Pokhara)</option>
                    <option value="Koshi Province">Koshi Province (Biratnagar / Dharan)</option>
                    <option value="Madhesh Province">Madhesh Province (Janakpur / Birgunj)</option>
                    <option value="Lumbini Province">Lumbini Province (Butwal / Bhairahawa)</option>
                    <option value="Karnali Province">Karnali Province (Surkhet)</option>
                    <option value="Sudurpashchim Province">Sudurpashchim Province (Dhangadhi)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g. 44600"
                    className="w-full px-3.5 py-2.5 atelier-input rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#f5efe6] mb-1.5">Country</label>
                  <input
                    type="text"
                    disabled
                    value={country}
                    className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[#7d7468]"
                  />
                </div>
              </div>
            </div>

            {/* 3. Shipping Options */}
            <div className="atelier-card rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
                3. Delivery Method
              </h2>

              <div className="space-y-3 text-xs">
                <label
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === "STANDARD"
                      ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/50"
                      : "border-white/[0.10] bg-[#0e0c0a] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="STANDARD"
                      checked={shippingMethod === "STANDARD"}
                      onChange={() => setShippingMethod("STANDARD")}
                      className="accent-[#d9a760]"
                    />
                    <div>
                      <p className="font-semibold text-sm text-[#f5efe6]">Standard Domestic Delivery</p>
                      <p className="text-[#b8afa2]">2 to 3 business days across Nepal</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#e7be82]">
                    {subtotal >= freeThreshold ? "FREE" : formatPrice(150)}
                  </span>
                </label>

                <label
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === "EXPRESS"
                      ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/50"
                      : "border-white/[0.10] bg-[#0e0c0a] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="EXPRESS"
                      checked={shippingMethod === "EXPRESS"}
                      onChange={() => setShippingMethod("EXPRESS")}
                      className="accent-[#d9a760]"
                    />
                    <div>
                      <p className="font-semibold text-sm text-[#f5efe6]">Express Priority Courier</p>
                      <p className="text-[#b8afa2]">Next business day dispatch for major cities</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#e7be82]">
                    {subtotal >= freeThreshold ? formatPrice(150) : formatPrice(300)}
                  </span>
                </label>
              </div>
            </div>

            {/* 4. Payment Method */}
            <div className="atelier-card rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
                4. Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {methods.ESEWA && (
                  <label
                    className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                      paymentMethod === "ESEWA"
                        ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/50"
                        : "border-white/[0.10] bg-[#0e0c0a] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="ESEWA"
                          checked={paymentMethod === "ESEWA"}
                          onChange={() => setPaymentMethod("ESEWA")}
                          className="accent-[#d9a760]"
                        />
                        <span className="font-bold text-sm text-[#f5efe6]">eSewa Wallet</span>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 font-bold rounded">
                        Popular
                      </span>
                    </div>
                    <p className="text-[11px] text-[#b8afa2] mt-2">
                      Pay securely using Nepal&apos;s leading digital wallet.
                    </p>
                  </label>
                )}

                {methods.KHALTI && (
                  <label
                    className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                      paymentMethod === "KHALTI"
                        ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/50"
                        : "border-white/[0.10] bg-[#0e0c0a] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="KHALTI"
                          checked={paymentMethod === "KHALTI"}
                          onChange={() => setPaymentMethod("KHALTI")}
                          className="accent-[#d9a760]"
                        />
                        <span className="font-bold text-sm text-[#f5efe6]">Khalti Gateway</span>
                      </div>
                      <Wallet className="w-4 h-4 text-purple-400" />
                    </div>
                    <p className="text-[11px] text-[#b8afa2] mt-2">
                      Pay via Khalti Wallet, ConnectIPS, or Mobile Banking.
                    </p>
                  </label>
                )}

                {/* Cash on Delivery */}
                <label
                  className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    paymentMethod === "COD"
                      ? "border-[#d9a760] bg-[#d9a760]/10 ring-1 ring-[#d9a760]/50"
                      : "border-white/[0.10] bg-[#0e0c0a] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="COD"
                        checked={paymentMethod === "COD"}
                        onChange={() => setPaymentMethod("COD")}
                        className="accent-[#d9a760]"
                      />
                      <span className="font-bold text-sm text-[#f5efe6]">Cash on Delivery</span>
                    </div>
                    <Truck className="w-4 h-4 text-[#d9a760]" />
                  </div>
                  <p className="text-[11px] text-[#b8afa2] mt-2">
                    Pay cash in hand when the courier delivers your package.
                  </p>
                </label>
              </div>

              {/* Instructions regarding payment secrets */}
              <div className="p-3.5 bg-[#0e0c0a] border border-white/[0.08] rounded-xl text-[11px] text-[#b8afa2] flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
                <span>
                  Payments are authenticated securely via server-side verification. Raw payment card secrets are never stored.
                </span>
              </div>
            </div>

            {/* Order Notes */}
            <div className="atelier-card rounded-2xl p-6">
              <label className="block font-semibold text-xs text-[#f5efe6] mb-1.5">
                Delivery Instructions / Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Ring bell upon arrival or leave with guard"
                className="w-full px-3.5 py-2.5 text-xs atelier-input rounded-xl"
              />
            </div>
          </div>

          {/* Right Column: Order Summary Preview & Submit */}
          <div className="lg:col-span-5 atelier-card rounded-2xl p-6 space-y-6 sticky top-28">
            <h2 className="font-serif text-lg font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
              Order Review ({items.length} items)
            </h2>

            {/* Items list */}
            <div className="divide-y divide-white/[0.08] max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.variantId} className="py-3 flex space-x-3 text-xs">
                  <div className="relative w-14 h-14 rounded-lg bg-[#181512] border border-white/[0.08] overflow-hidden flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#f5efe6] truncate">{item.name}</p>
                    <p className="text-[#b8afa2] text-[11px]">{item.variantName}</p>
                    <p className="text-[#7d7468] text-[11px]">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-[#e7be82]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Discount summary if applied */}
            {discount && (
              <div className="p-3 bg-[#d9a760]/10 border border-[#d9a760]/30 rounded-xl text-xs flex justify-between items-center text-[#e7be82]">
                <div className="flex items-center space-x-2">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Promo: <strong>{discount.code}</strong></span>
                </div>
                <span className="font-bold">-{formatPrice(discountAmount)}</span>
              </div>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-xs text-[#b8afa2] border-t border-white/[0.08] pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#f5efe6]">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Promotional Discount</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping ({shippingMethod === "EXPRESS" ? "Express" : "Standard"})</span>
                <span>
                  {shippingTotal === 0 ? (
                    <strong className="text-emerald-400">FREE</strong>
                  ) : (
                    formatPrice(shippingTotal)
                  )}
                </span>
              </div>

              <div className="border-t border-white/[0.08] pt-3 flex justify-between text-base font-bold text-[#f5efe6]">
                <span>Total Amount Due</span>
                <span className="font-serif text-xl text-[#e7be82]">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-[#d9a760] hover:bg-[#e7be82] text-[#110e0a] font-bold text-sm rounded-xl transition-all shadow-[0_10px_28px_rgba(217,167,96,0.25)] flex items-center justify-center space-x-2 disabled:opacity-50 btn-shimmer"
            >
              {isSubmitting ? (
                <span>Verifying &amp; Placing Order...</span>
              ) : (
                <>
                  <span>
                    Place Order &bull; {formatPrice(finalTotal)}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-[#7d7468] text-center leading-normal">
              By placing your order, you agree to Krag Organic&apos;s Terms of Service and Shipping Policies.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
