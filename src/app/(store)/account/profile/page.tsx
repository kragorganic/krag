"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/AuthContext";
import { User, MapPin, Plus, Check, AlertCircle } from "lucide-react";

interface Address {
  id: string;
  fullName: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefaultShipping: boolean;
}

export default function CustomerProfilePage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New address form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [fullName, setFullName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("Kathmandu");
  const [state, setState] = useState("Bagmati Province");
  const [postalCode, setPostalCode] = useState("44600");
  const [phone, setPhone] = useState("");
  const [isDefaultShipping, setIsDefaultShipping] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    fetch("/api/account/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.profile) {
          setAddresses(data.profile.addresses || []);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ADD_ADDRESS",
          address: {
            fullName,
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country: "Nepal",
            phone,
            isDefaultShipping,
          },
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAddresses((prev) => [data.address, ...prev]);
        setShowAddModal(false);
        setFullName("");
        setAddressLine1("");
        setAddressLine2("");
        setPhone("");
        setMessage({ text: "Delivery address added successfully!", isError: false });
      } else {
        setMessage({ text: data.message || "Failed to save address.", isError: true });
      }
    } catch {
      setMessage({ text: "Error saving address.", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
            Account Management
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
            Profile &amp; Address Book
          </h1>
        </div>
        <Link
          href="/account/orders"
          className="text-xs font-semibold text-[#d9a760] hover:underline"
        >
          &larr; Back to Order History
        </Link>
      </div>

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

      {/* Profile Overview Card */}
      <div className="atelier-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-lg font-semibold text-[#f5efe6] flex items-center space-x-2">
          <User className="w-5 h-5 text-[#d9a760]" />
          <span>Profile Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#b8afa2]">
          <div>
            <span className="block font-semibold text-[#f5efe6]">Full Name:</span>
            <span>{user?.name}</span>
          </div>
          <div>
            <span className="block font-semibold text-[#f5efe6]">Email Address:</span>
            <span>{user?.email}</span>
          </div>
          <div>
            <span className="block font-semibold text-[#f5efe6]">Account Role:</span>
            <span className="inline-block mt-1 px-2.5 py-0.5 bg-[#d9a760]/15 text-[#e7be82] border border-[#d9a760]/30 font-bold rounded">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Address Book */}
      <div className="atelier-card rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6] flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-[#d9a760]" />
            <span>Saved Domestic Addresses</span>
          </h2>

          <button
            type="button"
            onClick={() => setShowAddModal(!showAddModal)}
            className="flex items-center space-x-1 px-3.5 py-2 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Address</span>
          </button>
        </div>

        {/* Add Address Form Modal / Accordion */}
        {showAddModal && (
          <form
            onSubmit={handleAddAddress}
            className="p-5 bg-[#0e0c0a] border border-white/[0.08] rounded-2xl space-y-4 text-xs"
          >
            <h3 className="font-bold text-[#f5efe6]">New Delivery Address</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Recipient Name"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977 9841234567"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Street Address</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Street / House Number"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Kathmandu"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Province</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                >
                  <option value="Bagmati Province">Bagmati Province</option>
                  <option value="Gandaki Province">Gandaki Province</option>
                  <option value="Koshi Province">Koshi Province</option>
                  <option value="Madhesh Province">Madhesh Province</option>
                  <option value="Lumbini Province">Lumbini Province</option>
                  <option value="Karnali Province">Karnali Province</option>
                  <option value="Sudurpashchim Province">Sudurpashchim Province</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Postal Code</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="44600"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="defaultCheck"
                  checked={isDefaultShipping}
                  onChange={(e) => setIsDefaultShipping(e.target.checked)}
                  className="accent-[#d9a760] rounded"
                />
                <label htmlFor="defaultCheck" className="font-semibold text-[#f5efe6]">
                  Set as default shipping address
                </label>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Address"}
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-5 py-2 bg-white/[0.05] border border-white/[0.10] font-semibold text-[#b8afa2] rounded-xl hover:bg-white/[0.09]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Existing Addresses List */}
        {isLoading ? (
          <p className="text-xs text-[#b8afa2]">Loading addresses...</p>
        ) : addresses.length === 0 ? (
          <p className="text-xs text-[#b8afa2] py-4">No saved addresses on file.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                  addr.isDefaultShipping
                    ? "border-[#d9a760] bg-[#d9a760]/10"
                    : "border-white/[0.08] bg-[#0e0c0a]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#f5efe6]">{addr.fullName}</span>
                  {addr.isDefaultShipping && (
                    <span className="px-2 py-0.5 bg-[#d9a760] text-[#110e0a] text-[10px] font-bold rounded">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-[#b8afa2]">
                  {addr.addressLine1} {addr.addressLine2 && `, ${addr.addressLine2}`}
                </p>
                <p className="text-[#b8afa2]">
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p className="text-[#7d7468]">Phone: {addr.phone}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
