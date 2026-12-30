"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingBag, User, Search, Menu, X, ShieldAlert } from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
import { useAuth } from "@/features/auth/AuthContext";

export function Navbar() {
  const router = useRouter();
  const { itemCount, setIsCartDrawerOpen } = useCart();
  const { user, logout } = useAuth();
  const [panel, setPanel] = useState<"menu" | "search" | "account" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const header = useRef<HTMLElement>(null);
  const mobileMenuOpen = panel === "menu";
  const searchOpen = panel === "search";
  const accountDropdownOpen = panel === "account";

  useEffect(() => {
    if (!panel) return;
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const url = `/products?q=${encodeURIComponent(searchQuery.trim())}`;
      if (window.location.pathname === "/products") {
        window.history.pushState(null, "", url);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        router.push(url);
      }
      setPanel(null);
    }
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#12100e] border-b border-white/[0.07] text-[#e7be82] text-[11px] py-2 px-4 text-center font-medium tracking-[0.06em] flex items-center justify-center space-x-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#d9a760] animate-pulse" />
        <span>Free standard delivery across Nepal on orders of Rs. 3,500 or more</span>
      </div>

      {/* Main Navigation */}
      <header
        ref={header}
        onClick={event => {
          if ((event.target as Element).closest("a")) setPanel(null);
        }}
        className="sticky top-0 z-40 bg-[#0a0908]/85 backdrop-blur-xl border-b border-white/[0.08] transition-all"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setPanel(mobileMenuOpen ? null : "menu")}
                aria-expanded={mobileMenuOpen}
                className="p-2 text-[#f5efe6] hover:text-[#d9a760] focus:outline-none transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Brand Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center space-x-3.5 group">
                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#f7f4ee] p-1 border border-white/20 shadow-[0_4px_16px_rgba(0,0,0,0.45)] group-hover:scale-105 group-hover:border-[#d9a760]/60 transition-all duration-300 flex items-center justify-center">
                  <Image
                    src="/images/krag-logo.jpeg"
                    alt="KRAG Logo"
                    width={44}
                    height={44}
                    priority
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-2xl font-semibold tracking-tight text-[#f5efe6] leading-none group-hover:text-[#e7be82] transition-colors">
                    KRAG
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.26em] text-[#d9a760] font-semibold mt-1">
                    ORGANIC &bull; NEPAL
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-7 text-[13px] font-medium text-[#b8afa2]">
              <Link href="/products" className="hover:text-[#f5efe6] transition-colors py-1">
                All Supplements
              </Link>
              <Link href="/products?category=protein-powder" className="hover:text-[#f5efe6] transition-colors py-1">
                Protein
              </Link>
              <Link href="/products?category=creatine" className="hover:text-[#f5efe6] transition-colors py-1">
                Creatine
              </Link>
              <Link href="/products?category=pre-workout" className="hover:text-[#f5efe6] transition-colors py-1">
                Pre-Workout
              </Link>
              <Link href="/products?category=recovery" className="hover:text-[#f5efe6] transition-colors py-1">
                Recovery
              </Link>
              <Link href="/products?category=wellness" className="hover:text-[#f5efe6] transition-colors py-1">
                Wellness
              </Link>
              <Link href="/#our-standards" className="hover:text-[#d9a760] transition-colors text-[#7d7468] py-1">
                Our Standards
              </Link>
            </nav>

            {/* Right Action Icons: Search, Account, Cart */}
            <div className="flex items-center space-x-2.5 sm:space-x-3.5">
              {/* Search Toggle */}
              <button
                type="button"
                onClick={() => setPanel(searchOpen ? null : "search")}
                aria-expanded={searchOpen}
                className="p-2.5 text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.06] rounded-full transition-colors border border-transparent hover:border-white/[0.08]"
                aria-label="Search Catalog"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Account Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPanel(accountDropdownOpen ? null : "account")}
                  aria-expanded={accountDropdownOpen}
                  className="p-2.5 text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.06] rounded-full transition-colors flex items-center space-x-1.5 border border-transparent hover:border-white/[0.08]"
                  aria-label="Account Settings"
                >
                  <User className="w-5 h-5" />
                  {user && (
                    <span className="hidden md:inline-block text-xs font-semibold max-w-[80px] truncate text-[#e7be82]">
                      {user.name.split(" ")[0]}
                    </span>
                  )}
                </button>

                {accountDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-60 bg-[#141210]/95 backdrop-blur-xl border border-white/[0.12] rounded-2xl shadow-[0_24px_48px_rgba(0,0,0,0.75)] py-2 z-50 text-sm animate-scale-up">
                    {user ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-white/[0.08]">
                          <p className="font-semibold text-[#f5efe6] truncate">{user.name}</p>
                          <p className="text-xs text-[#7d7468] truncate">{user.email}</p>
                          <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-semibold bg-[#d9a760]/15 text-[#e7be82] border border-[#d9a760]/30 rounded-full">
                            {user.role}
                          </span>
                        </div>

                        {user.role === "ADMIN" && (
                          <Link
                            href="/admin"
                            className="flex items-center space-x-2 px-4 py-2.5 text-[#e7be82] hover:bg-white/[0.05] font-medium transition-colors"
                          >
                            <ShieldAlert className="w-4 h-4 text-[#d9a760]" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}

                        <Link
                          href="/account/orders"
                          className="block px-4 py-2 text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] transition-colors"
                        >
                          My Orders
                        </Link>
                        <Link
                          href="/account/profile"
                          className="block px-4 py-2 text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] transition-colors"
                        >
                          Profile & Addresses
                        </Link>
                        <div className="border-t border-white/[0.08] my-1" />
                        <button
                          type="button"
                          onClick={() => {
                            setPanel(null);
                            logout();
                          }}
                          className="w-full text-left px-4 py-2 text-rose-400 hover:bg-rose-500/10 font-medium transition-colors"
                        >
                          Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-2 text-xs text-[#7d7468] border-b border-white/[0.08]">
                          Welcome to Krag Organic
                        </div>
                        <Link
                          href="/login"
                          className="block px-4 py-2.5 text-[#f5efe6] font-medium hover:bg-white/[0.05] transition-colors"
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="block px-4 py-2 text-[#d9a760] hover:bg-white/[0.05] font-medium transition-colors"
                        >
                          Create Free Account
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Cart Drawer Button */}
              <button
                type="button"
                onClick={() => { setPanel(null); setIsCartDrawerOpen(true); }}
                className="relative p-2.5 bg-[#d9a760] text-[#110e0a] hover:bg-[#e7be82] rounded-full transition-all shadow-[0_6px_20px_rgba(217,167,96,0.28)] btn-press"
                aria-label="Open Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#f5efe6] text-[#110e0a] text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#0a0908]">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-white/[0.08] bg-[#12100e]/95 backdrop-blur-xl px-4 py-3.5 sm:px-6 animate-fade-in-down">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7d7468]" />
                <input
                  type="text"
                  placeholder="Search organic whey, micronized creatine, pre-workout, Shilajit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 text-sm atelier-input rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#d9a760] text-[#110e0a] text-sm font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setPanel(null)}
                aria-label="Close search"
                className="p-2 text-[#7d7468] hover:text-[#f5efe6] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden max-h-[calc(100dvh-7rem)] overflow-y-auto border-t border-white/[0.08] bg-[#0f0d0b]/98 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1.5">
            <Link
              href="/products"
              className="block px-3.5 py-2.5 text-base font-medium text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              All Supplements
            </Link>
            <Link
              href="/products?category=protein-powder"
              className="block px-3.5 py-2.5 text-base font-medium text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              Protein Powders
            </Link>
            <Link
              href="/products?category=creatine"
              className="block px-3.5 py-2.5 text-base font-medium text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              Creatine & Strength
            </Link>
            <Link
              href="/products?category=pre-workout"
              className="block px-3.5 py-2.5 text-base font-medium text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              Pre-Workout & Focus
            </Link>
            <Link
              href="/products?category=recovery"
              className="block px-3.5 py-2.5 text-base font-medium text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              Recovery & Hydration
            </Link>
            <Link
              href="/products?category=wellness"
              className="block px-3.5 py-2.5 text-base font-medium text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
            >
              Daily Wellness & Shilajit
            </Link>
            <Link
              href="/#our-standards"
              className="block px-3.5 py-2.5 text-base font-medium text-[#7d7468] hover:text-[#d9a760] hover:bg-white/[0.05] rounded-xl"
            >
              Our Quality Standards
            </Link>

            <div className="border-t border-white/[0.08] pt-4 mt-2">
              {user ? (
                <div className="space-y-2">
                  <div className="text-xs text-[#7d7468] px-3.5">Signed in as {user.name}</div>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="block px-3.5 py-2 text-[#e7be82] font-semibold bg-[#d9a760]/12 border border-[#d9a760]/25 rounded-xl"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    href="/account/orders"
                    className="block px-3.5 py-2 text-sm text-[#f5efe6] hover:bg-white/[0.05] rounded-xl"
                  >
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      logout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-xl"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex space-x-3 pt-2">
                  <Link
                    href="/login"
                    className="flex-1 text-center py-2.5 text-sm font-semibold text-[#f5efe6] border border-white/15 rounded-xl hover:bg-white/[0.05]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 text-center py-2.5 text-sm font-bold text-[#110e0a] bg-[#d9a760] rounded-xl"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
