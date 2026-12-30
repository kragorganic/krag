"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, AlertCircle, ShieldCheck, Lock } from "lucide-react";

interface SettingsFormProps {
  initialSettings: Record<string, string>;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();

  const [storeName, setStoreName] = useState(initialSettings["store_name"] || "Krag Organic");
  const [storeTagline, setStoreTagline] = useState(initialSettings["store_tagline"] || "Pure botanical sports nutrition & clean supplements");
  const [storeEmail, setStoreEmail] = useState(initialSettings["store_email"] || "kragorganic@gmail.com");
  const [storePhone, setStorePhone] = useState(initialSettings["store_phone"] || "+977 9816840755");
  const [storeAddress, setStoreAddress] = useState(initialSettings["store_address"] || "Kathmandu Valley, Nepal");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(initialSettings["free_shipping_threshold"] || "3500");
  const [standardShippingFee, setStandardShippingFee] = useState(initialSettings["standard_shipping_fee"] || "150");
  const [expressShippingFee, setExpressShippingFee] = useState(initialSettings["express_shipping_fee"] || "300");
  const [announcementBar, setAnnouncementBar] = useState(initialSettings["announcement_bar"] || "Free Delivery across Nepal on orders over Rs. 3,500");

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const payload = {
        store_name: storeName,
        store_tagline: storeTagline,
        store_email: storeEmail,
        store_phone: storePhone,
        store_address: storeAddress,
        free_shipping_threshold: freeShippingThreshold,
        standard_shipping_fee: standardShippingFee,
        express_shipping_fee: expressShippingFee,
        announcement_bar: announcementBar,
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage({ text: "Store configuration saved successfully!", isError: false });
        router.refresh();
      } else {
        setMessage({ text: data.message || "Failed to save settings.", isError: true });
      }
    } catch {
      setMessage({ text: "Error saving settings.", isError: true });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl text-xs">
      {message && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center space-x-2 border ${
            message.isError
              ? "bg-rose-500/12 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/12 border-emerald-500/30 text-emerald-300"
          }`}
        >
          {message.isError ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Brand Identity & Contact */}
      <div className="atelier-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
          1. Brand Identity &amp; Customer Service
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">Store Name</label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">Customer Care Email</label>
            <input
              type="email"
              required
              value={storeEmail}
              onChange={(e) => setStoreEmail(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">Support Phone Hotline</label>
            <input
              type="text"
              required
              value={storePhone}
              onChange={(e) => setStorePhone(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">Physical Office Address</label>
            <input
              type="text"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-[#f5efe6] mb-1.5">Store Slogan / Tagline</label>
            <input
              type="text"
              value={storeTagline}
              onChange={(e) => setStoreTagline(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Shipping & Delivery Configuration */}
      <div className="atelier-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
          2. Domestic Shipping &amp; Delivery Rules (Nepal)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">
              Free Delivery Order Threshold (NPR)
            </label>
            <input
              type="number"
              required
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl font-bold text-[#e7be82]"
            />
            <span className="text-[10px] text-[#7d7468] mt-1 block">
              Cart subtotals above this amount receive free domestic shipping.
            </span>
          </div>

          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">
              Standard Domestic Delivery Fee (NPR)
            </label>
            <input
              type="number"
              required
              value={standardShippingFee}
              onChange={(e) => setStandardShippingFee(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#f5efe6] mb-1.5">
              Express Priority Courier Fee (NPR)
            </label>
            <input
              type="number"
              required
              value={expressShippingFee}
              onChange={(e) => setExpressShippingFee(e.target.value)}
              className="w-full px-3.5 py-2 atelier-input rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Storefront Banners & Notices */}
      <div className="atelier-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
          3. Top Announcement Header Bar
        </h2>

        <div>
          <label className="block font-semibold text-[#f5efe6] mb-1.5">Announcement Marquee Text</label>
          <input
            type="text"
            value={announcementBar}
            onChange={(e) => setAnnouncementBar(e.target.value)}
            className="w-full px-3.5 py-2 atelier-input rounded-xl"
          />
        </div>
      </div>

      {/* Permanent Developer & Platform Attribution (Locked & Non-Editable) */}
      <div className="bg-[#0e0c0a] border border-white/[0.08] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-[#d9a760]" />
            <h2 className="font-serif text-base font-semibold text-[#f5efe6]">
              4. System Architecture &amp; Platform Developer
            </h2>
          </div>
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#d9a760]/12 text-[#e7be82] border border-[#d9a760]/30">
            <ShieldCheck className="w-3 h-3 text-[#d9a760]" />
            <span>Immutable Core System Component</span>
          </span>
        </div>

        <p className="text-xs text-[#b8afa2] leading-relaxed">
          This eCommerce platform, authentication system, database models, and domestic payment integrations (eSewa &amp; Khalti) were built by <strong className="text-[#f5efe6]">Kushal Adhikari</strong>. This attribution is hardcoded into the codebase and cannot be edited, overridden, or removed from this administration portal.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="p-3.5 bg-[#141210] border border-white/[0.08] rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7d7468] block tracking-wider">
                Platform Developer
              </span>
              <span className="text-xs font-bold text-[#f5efe6] mt-0.5 block">
                Kushal Adhikari
              </span>
            </div>
            <span className="text-[10px] text-[#7d7468] font-mono bg-white/[0.05] px-2 py-0.5 rounded border border-white/[0.08]">
              Read-Only
            </span>
          </div>

          <div className="p-3.5 bg-[#141210] border border-white/[0.08] rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7d7468] block tracking-wider">
                Support &amp; Contact
              </span>
              <a
                href="mailto:kragorganic@gmail.com"
                className="text-xs font-bold text-[#e7be82] hover:underline mt-0.5 block"
              >
                kragorganic@gmail.com
              </a>
            </div>
            <span className="text-[10px] text-[#7d7468] font-mono bg-white/[0.05] px-2 py-0.5 rounded border border-white/[0.08]">
              Verified
            </span>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="px-8 py-3 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] transition-colors disabled:opacity-50"
        >
          {isSaving ? "Saving Configuration..." : "Save Store Settings"}
        </button>
      </div>
    </form>
  );
}
