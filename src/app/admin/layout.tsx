import React from "react";
import Link from "next/link";
import Image from "next/image";
import { requireAdminPage } from "@/lib/admin-page";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  Tag,
  Settings,
  History,
  Store,
  ShieldCheck,
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminPage();

  const navLinks = [
    { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/inventory", label: "Inventory & Alerts", icon: Boxes },
    { href: "/admin/orders", label: "Orders & Fulfillment", icon: ShoppingCart },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/promotions", label: "Discounts & Promo", icon: Tag },
    { href: "/admin/settings", label: "Store Settings", icon: Settings },
    { href: "/admin/audit-logs", label: "Security & Audit Logs", icon: History },
  ];

  return (
    <div className="min-h-screen flex bg-[#0a0908] text-[#f5efe6]">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0d0c0a] text-[#f5efe6] flex flex-col flex-shrink-0 border-r border-white/[0.08] hidden md:flex">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
          <Link href="/admin" className="flex items-center space-x-3">
            <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-[#f7f4ee] p-1 border border-white/20 flex items-center justify-center">
              <Image
                src="/images/krag-logo.jpeg"
                alt="KRAG Logo"
                width={36}
                height={36}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-serif text-lg font-semibold text-[#f5efe6] block leading-none">
                KRAG
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#d9a760] font-semibold">
                ADMIN PORTAL
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto text-xs">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-[#b8afa2] hover:text-[#f5efe6] hover:bg-white/[0.06] transition-colors font-medium"
              >
                <Icon className="w-4 h-4 flex-shrink-0 text-[#d9a760]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer with Storefront Link & Admin Profile */}
        <div className="p-4 border-t border-white/[0.08] space-y-3">
          <Link
            href="/"
            className="flex items-center space-x-2 px-3.5 py-2.5 text-xs font-bold text-[#110e0a] bg-[#d9a760] hover:bg-[#e7be82] rounded-xl transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Open Public Storefront</span>
          </Link>

          <div className="px-3 py-2.5 text-xs bg-[#141210] border border-white/[0.08] rounded-xl flex items-center space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <div className="overflow-hidden">
              <p className="font-semibold text-[#f5efe6] truncate">{user.name}</p>
              <p className="text-[10px] text-[#7d7468] truncate">{user.email}</p>
            </div>
          </div>

          {/* Immutable Developer Credit */}
          <div className="px-3 py-2.5 text-[11px] bg-[#110f0d] rounded-xl border border-white/[0.08] space-y-1">
            <div className="flex items-center justify-between text-[#7d7468]">
              <span className="font-semibold uppercase text-[9px] tracking-wider text-[#d9a760]">System Architect</span>
              <span className="text-[9px] bg-[#d9a760]/12 text-[#e7be82] border border-[#d9a760]/25 px-1.5 py-0.5 rounded font-mono">PROTECTED</span>
            </div>
            <p className="font-bold text-[#f5efe6] text-xs">Kushal Adhikari</p>
            <p className="text-[#7d7468] text-[10px]">Lead Platform Engineer</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Mobile Nav Header */}
        <header className="md:hidden bg-[#0d0c0a] text-[#f5efe6] p-4 flex items-center justify-between border-b border-white/[0.08]">
          <Link href="/admin" className="font-serif font-semibold text-base">
            KRAG <span className="text-[#d9a760] text-xs">ADMIN</span>
          </Link>
          <Link href="/" className="text-xs text-[#d9a760] font-semibold">Storefront</Link>
        </header>

        <nav aria-label="Admin sections" className="flex gap-4 overflow-x-auto bg-[#0d0c0a] border-b border-white/[0.08] px-4 pb-3 text-xs text-[#b8afa2] md:hidden">
          {navLinks.map(item => (
            <Link key={item.href} href={item.href} className="shrink-0 py-2 hover:text-[#f5efe6]">{item.label}</Link>
          ))}
        </nav>

        {/* Content Body */}
        <main className="p-6 lg:p-10 max-w-7xl w-full mx-auto flex-1">
          {children}
        </main>

        {/* Admin Footer */}
        <footer className="border-t border-white/[0.08] bg-[#0d0c0a] px-6 py-4 text-xs text-[#7d7468]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>&copy; {new Date().getFullYear()} Krag Organic &bull; Enterprise Admin Portal</span>
            <span className="flex items-center space-x-1.5 text-[11px]">
              <span>System designed &amp; developed by <strong className="text-[#f5efe6] font-semibold">Kushal Adhikari</strong></span>
              <span>&bull;</span>
              <a href="mailto:kragorganic@gmail.com" className="text-[#d9a760] font-medium hover:underline">
                kragorganic@gmail.com
              </a>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
