"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        setMessage("Thank you for subscribing to Krag Organic updates.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.message || "Failed to subscribe. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Failed to subscribe. Please check connection.");
    }
  };

  return (
    <footer className="bg-[#080706] text-[#f5efe6] pt-16 pb-12 border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Brand & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/[0.08]">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3.5">
              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#f7f4ee] p-1 border border-white/20 shadow-sm flex items-center justify-center">
                <Image
                  src="/images/krag-logo.jpeg"
                  alt="KRAG Organic Logo"
                  width={44}
                  height={44}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-semibold tracking-tight text-[#f5efe6] leading-none">
                  KRAG <span className="text-[#d9a760] text-sm font-sans font-semibold uppercase tracking-[0.24em] ml-1.5">ORGANIC</span>
                </span>
                <span className="text-[9px] uppercase tracking-[0.24em] text-[#7d7468] font-medium mt-1">
                  CREATE &bull; INSPIRE &bull; GROW
                </span>
              </div>
            </div>
            <p className="text-sm text-[#b8afa2] leading-relaxed max-w-md">
              Explore Krag Organic&apos;s pure botanical nutrition and PROKAM chocolate drink pre-mix, crafted in Nepal.
            </p>
            <div className="flex items-center space-x-2 text-xs text-[#e7be82] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#d9a760]" />
              <span>Check the package for ingredients and allergens</span>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-1.5">
              Join the Krag Wellness Circle
            </h3>
            <p className="text-xs text-[#b8afa2] mb-4">
              Receive evidence-informed training nutrition guides, new small-batch releases, and exclusive member discounts.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7d7468]" />
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={status === "loading" || status === "success"}
                  className="w-full pl-10 pr-4 py-2.5 text-sm atelier-input rounded-xl"
                />
              </div>
              <button
                type="submit"
                disabled={status === "loading" || status === "success"}
                className="px-6 py-2.5 bg-[#d9a760] text-[#110e0a] font-bold text-sm rounded-xl hover:bg-[#e7be82] transition-colors flex items-center justify-center space-x-2 disabled:opacity-70 btn-shimmer"
              >
                {status === "loading" ? (
                  <span>Subscribing...</span>
                ) : status === "success" ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Subscribed</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {message && (
              <p
                className={`text-xs mt-2 ${
                  status === "success" ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>

        {/* Middle Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-b border-white/[0.08] text-sm">
          <div>
            <h4 className="font-semibold text-[#f5efe6] uppercase text-[11px] tracking-[0.16em] mb-4">
              Supplements
            </h4>
            <ul className="space-y-2.5 text-[#b8afa2]">
              <li>
                <Link href="/products?category=protein-powder" className="hover:text-[#e7be82] transition-colors">
                  Grass-Fed Whey & Plant
                </Link>
              </li>
              <li>
                <Link href="/products?category=creatine" className="hover:text-[#e7be82] transition-colors">
                  Micronized Creatine
                </Link>
              </li>
              <li>
                <Link href="/products?category=pre-workout" className="hover:text-[#e7be82] transition-colors">
                  Natural Pre-Workouts
                </Link>
              </li>
              <li>
                <Link href="/products?category=recovery" className="hover:text-[#e7be82] transition-colors">
                  Electrolytes & BCAAs
                </Link>
              </li>
              <li>
                <Link href="/products?category=wellness" className="hover:text-[#e7be82] transition-colors">
                  Himalayan Shilajit
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[#f5efe6] uppercase text-[11px] tracking-[0.16em] mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-[#b8afa2]">
              <li>
                <Link href="/shipping-policy" className="hover:text-[#e7be82] transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#e7be82] transition-colors">
                  Returns & Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-[#e7be82] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <a
                  href="tel:+9779816840755"
                  className="text-[#7d7468] hover:text-[#e7be82] transition-colors"
                >
                  Hotline: +977 9816840755
                </a>
              </li>
              <li>
                <a
                  href="mailto:kragorganic@gmail.com"
                  className="text-[#7d7468] hover:text-[#e7be82] transition-colors"
                >
                  kragorganic@gmail.com
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[#f5efe6] uppercase text-[11px] tracking-[0.16em] mb-4">
              Brand & Quality
            </h4>
            <ul className="space-y-2.5 text-[#b8afa2]">
              <li>
                <Link href="/#our-standards" className="hover:text-[#e7be82] transition-colors">
                  Sourcing & Quality Pillars
                </Link>
              </li>
              <li>
                <Link href="/#story" className="hover:text-[#e7be82] transition-colors">
                  Our Mission & Story
                </Link>
              </li>
              <li>
                <span className="text-xs text-[#7d7468]">Bagmati Province, Nepal</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[#f5efe6] uppercase text-[11px] tracking-[0.16em] mb-4">
              Accepted Payments
            </h4>
            <div className="space-y-2 text-xs text-[#b8afa2]">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/25 rounded-md text-emerald-300 font-semibold text-[11px]">
                  eSewa Digital Wallet
                </span>
                <span className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/25 rounded-md text-purple-300 font-semibold text-[11px]">
                  Khalti Gateway
                </span>
                <span className="px-2.5 py-1 bg-[#d9a760]/10 border border-[#d9a760]/25 rounded-md text-[#e7be82] font-semibold text-[11px]">
                  Cash on Delivery (COD)
                </span>
              </div>
              <p className="text-[11px] text-[#7d7468] pt-2 leading-relaxed">
                All transactions are processed through encrypted, server-verified integrations. No raw card data is ever collected or stored.
              </p>
            </div>
          </div>
        </div>

        {/* Creator Attribution (Immutable Core Component) */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-[#13110f] px-5 py-4 rounded-2xl border border-white/[0.08]">
          <div className="flex items-center space-x-2.5 text-[#d9a760]">
            <span className="w-2 h-2 rounded-full bg-[#d9a760] animate-pulse" />
            <span className="font-medium tracking-wide text-[#f5efe6]">
              Website Designed &amp; Developed by <strong className="text-[#e7be82] font-bold">Kushal Adhikari</strong>
            </span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#7d7468]">Customer Support:</span>
            <a
              href="mailto:kragorganic@gmail.com"
              className="text-[#d9a760] hover:text-[#f5efe6] font-semibold underline underline-offset-4 transition-colors"
            >
              kragorganic@gmail.com
            </a>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-[#7d7468] gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p>
              &copy; {new Date().getFullYear()} Krag Organic Technologies Ltd. All rights reserved.
            </p>
            <p className="text-[11px] text-[#665e53]">
              Nutrition details are provisional until verified against product labels. These products are not intended to diagnose, treat, cure, or prevent any medical disease.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs text-[#b8afa2]">
            <Link href="/privacy" className="hover:text-[#e7be82] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#e7be82] transition-colors">
              Terms of Service
            </Link>
            <Link href="/shipping-policy" className="hover:text-[#e7be82] transition-colors">
              Shipping Policy
            </Link>
            <Link href="/refund-policy" className="hover:text-[#e7be82] transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
