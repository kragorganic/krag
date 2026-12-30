import { connection } from "next/server";
import { Suspense } from "react";
import { cardSelect } from "@/lib/catalog";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Leaf, Sparkles, Award, Zap } from "lucide-react";
import { getDb } from "@/lib/db";
import { ProductCard } from "@/components/catalog/ProductCard";
import { HomeSectionScroll } from "@/components/layout/HomeSectionScroll";


export default function HomePage() {
  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section — Monumental Editorial & 3-Panel Studio Stage */}
      <section className="relative bg-[#0a0908] text-[#f5efe6] overflow-hidden border-b border-white/[0.07]">
        {/* Atmospheric radial spotlight & subtle hairline glow */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[460px] rounded-full bg-[#d9a760]/[0.10] blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[620px] h-[260px] rounded-full bg-[#0d7a6f]/[0.06] blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24 relative z-10">
          {/* Centered Editorial Masthead */}
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-[#d9a760]/10 border border-[#d9a760]/30 text-[#e7be82] text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#d9a760]" />
              <span>Krag Organic &bull; Parsa 02, Sarlahi, Nepal</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight text-[#f5efe6] leading-[1.05]">
              Pure Botanical{" "}
              <span className="italic font-normal text-[#d9a760] block sm:inline">
                Chocolate Nutrition.
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-[#b8afa2] max-w-2xl mx-auto leading-relaxed">
              PROKAM All-Natural Chocolate Drink Pre-Mix — rich cocoa, wholesome plant &amp; dairy protein, and zero synthetic dyes or chemical fillers.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href="/products/prokam-chocolate-drink-pre-mix"
                className="w-full sm:w-auto px-8 py-4 bg-[#d9a760] text-[#110e0a] hover:bg-[#e7be82] font-bold text-sm rounded-xl transition-all shadow-[0_14px_36px_rgba(217,167,96,0.28)] flex items-center justify-center space-x-2.5 group btn-shimmer btn-press"
              >
                <span>Order PROKAM 200g &mdash; Rs. 499</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/products"
                className="w-full sm:w-auto px-7 py-4 bg-white/[0.04] hover:bg-white/[0.08] text-[#f5efe6] border border-white/[0.14] font-semibold text-sm rounded-xl transition-all flex items-center justify-center btn-press hover:border-[#d9a760]/45"
              >
                View Product Details
              </Link>
            </div>
          </div>

          {/* 3-Panel Architectural Showcase Stage */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-fade-in animation-delay-200">
            {/* Left Spec Ledger */}
            <div className="lg:col-span-3 atelier-card rounded-3xl p-6 flex flex-col justify-between space-y-6 order-2 lg:order-1">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9a760] font-semibold">
                    01 / Formulation
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <h2 className="font-serif text-xl font-semibold text-[#f5efe6] leading-snug">
                  Small-Batch Single Release
                </h2>

                <dl className="divide-y divide-white/[0.08] text-xs pt-1">
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#7d7468]">Net Weight</dt>
                    <dd className="font-mono font-semibold text-[#f5efe6]">200g</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#7d7468]">Price</dt>
                    <dd className="font-serif text-base font-bold text-[#e7be82]">Rs. 499</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#7d7468]">Flavour</dt>
                    <dd className="font-medium text-[#f5efe6]">Rich Chocolate</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#7d7468]">Origin</dt>
                    <dd className="font-medium text-emerald-300">Made in Nepal</dd>
                  </div>
                </dl>
              </div>

              <p className="text-[11px] text-[#7d7468] leading-relaxed border-t border-white/[0.08] pt-4">
                Crafted without sucralose, synthetic dyes, or gut-irritating gums.
              </p>
            </div>

            {/* Center Unobstructed Studio Pedestal */}
            <Link
              href="/products/prokam-chocolate-drink-pre-mix"
              className="lg:col-span-6 relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-auto lg:min-h-[420px] rounded-3xl overflow-hidden border border-[#d9a760]/30 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95)] bg-[#141210] group order-1 lg:order-2"
            >
              <Image
                src="/images/Prokam.jpeg"
                alt="PROKAM All-Natural Chocolate Drink Pre-Mix 200g"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl pointer-events-none" />
            </Link>

            {/* Right Ritual & Purity Card */}
            <div className="lg:col-span-3 atelier-card rounded-3xl p-6 flex flex-col justify-between space-y-6 order-3">
              <div className="space-y-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9a760] font-semibold block">
                  02 / Daily Ritual
                </span>
                <h2 className="font-serif text-xl font-semibold text-[#f5efe6] leading-snug">
                  Nourishing Everyday, The Natural Way
                </h2>
                <p className="text-xs text-[#b8afa2] leading-relaxed">
                  Whisk 2 scoops (30g) into 200&ndash;250ml of warm or chilled milk or water for steady daily energy and clean protein recovery.
                </p>
              </div>

              <ul className="space-y-3 border-t border-white/[0.08] pt-4 text-xs text-[#b8afa2]">
                <li className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
                  <span>100% Nepali Natural Ingredients</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Leaf className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
                  <span>Zero Synthetic Dyes or Fillers</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Award className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
                  <span>High Natural Protein Content</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <Zap className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
                  <span>Free Delivery &gt; Rs. 3,500</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<p role="status" className="py-12 text-center text-[#b8afa2]">Loading the catalog…</p>}>
        <HomeCatalog />
      </Suspense>
    </div>
  );
}

async function HomeCatalog() {
  await connection();
  const products = await getDb().product.findMany({
    where: {
      isActive: true,
      OR: [{ isFeatured: true }, { isBestseller: true }, { isNewArrival: true }],
    },
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });
  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 4);
  const featuredIds = new Set(featuredProducts.map(p => p.id));
  const bestsellers = products.filter(p => p.isBestseller && !featuredIds.has(p.id)).slice(0, 4);
  const newArrivals = products.filter(p => p.isNewArrival && !featuredIds.has(p.id)).slice(0, 4);

  return (
    <>
      <HomeSectionScroll />
      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
              Handcrafted Batches
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-1.5">
              Featured Formulations
            </h2>
          </div>
          <Link
            href="/products"
            className="mt-3 sm:mt-0 text-sm font-semibold text-[#d9a760] hover:text-[#e7be82] flex items-center space-x-1.5 transition-colors"
          >
            <span>See entire collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Quality Standards Section (#our-standards) */}
      <section id="our-standards" className="bg-[#0f0d0b] py-20 border-y border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
              Uncompromising Standards
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-2">
              Why We Refuse Industry Shortcuts
            </h2>
            <p className="text-sm sm:text-base text-[#b8afa2] mt-3 leading-relaxed">
              Most supermarket fitness supplements rely on high-heat processing, artificial flavorings to mask degraded proteins, and cheap fillers. Krag Organic takes the artisan, clinically respected route.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="atelier-card p-7 rounded-2xl card-hover-lift flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#d9a760]/12 border border-[#d9a760]/30 text-[#e7be82] font-mono text-sm flex items-center justify-center font-bold mb-5">
                  01
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-2">
                  Cold Ceramic Microfiltration
                </h3>
                <p className="text-xs text-[#b8afa2] leading-relaxed">
                  We process our dairy at non-denaturing temperatures under 10°C, preserving active immunoglobulins, alpha-lactalbumin, and lactoferrin.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.08] text-[11px] font-semibold text-[#d9a760]">
                Zero heat damage
              </div>
            </div>

            <div className="atelier-card p-7 rounded-2xl card-hover-lift flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono text-sm flex items-center justify-center font-bold mb-5">
                  02
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-2">
                  Zero Sucralose &amp; Gums
                </h3>
                <p className="text-xs text-[#b8afa2] leading-relaxed">
                  Zero artificial chemical sweeteners or gut-irritating xanthan/guar gums. Sweetened naturally using Madagascar vanilla, organic cacao, and whole leaf stevia.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.08] text-[11px] font-semibold text-emerald-300">
                Clean gut microbiome
              </div>
            </div>

            <div className="atelier-card p-7 rounded-2xl card-hover-lift flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#d9a760]/12 border border-[#d9a760]/30 text-[#e7be82] font-mono text-sm flex items-center justify-center font-bold mb-5">
                  03
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-2">
                  100% Label Transparency
                </h3>
                <p className="text-xs text-[#b8afa2] leading-relaxed">
                  Every active compound is explicitly labeled with exact milligram dosages. We never hide behind proprietary blends or undisclosed filler compounds.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.08] text-[11px] font-semibold text-[#d9a760]">
                Fully disclosed formulas
              </div>
            </div>

            <div className="atelier-card p-7 rounded-2xl card-hover-lift flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono text-sm flex items-center justify-center font-bold mb-5">
                  04
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#f5efe6] mb-2">
                  High Himalayan Botanicals
                </h3>
                <p className="text-xs text-[#b8afa2] leading-relaxed">
                  Authentic gold-grade Shilajit hand-harvested at 16,000+ feet in the pristine Himalayas, standardized to high natural fulvic and humic acid profiles.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.08] text-[11px] font-semibold text-emerald-300">
                Pristine elevation harvesting
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bestsellers Section */}
      {bestsellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
                Customer Favorites
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-1.5">
                Top Rated Formulations
              </h2>
            </div>
            <Link
              href="/products?collection=bestsellers"
              className="mt-3 sm:mt-0 text-sm font-semibold text-[#d9a760] hover:text-[#e7be82] flex items-center space-x-1.5 transition-colors"
            >
              <span>View all bestsellers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Brand Story & Mission Section */}
      <section id="story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="atelier-card text-[#f5efe6] rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-5 relative z-10">
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
                The Krag Organic Story
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#f5efe6]">
                Born From A Passion For Clean Mountain Athletics
              </h2>
              <p className="text-sm text-[#b8afa2] leading-relaxed">
                Founded in the foothills of the Himalayas, Krag Organic started with a simple question: Why must athletes choose between effective sports supplements and clean, unadulterated botanical ingredients?
              </p>
              <p className="text-sm text-[#b8afa2] leading-relaxed">
                We set out to formulate supplements with the same exacting standards used by fine herbalists and Olympic coaches. Grass-fed dairy, ultra-fine micronization, organic adaptogens, and uncompromised transparency.
              </p>
              <div className="pt-3">
                <Link
                  href="/products"
                  className="inline-flex items-center space-x-2 px-6 py-3.5 bg-[#d9a760] text-[#110e0a] font-bold text-xs rounded-xl hover:bg-[#e7be82] transition-colors btn-shimmer"
                >
                  <span>Experience The Difference</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-full">
              <Image
                src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80"
                alt="Athletic training fueled by pure organic supplements"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#13110f] via-[#13110f]/30 to-transparent hidden lg:block" />
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
                Latest Research &amp; Blends
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-1.5">
                New Small-Batch Arrivals
              </h2>
            </div>
            <Link
              href="/products?collection=new"
              className="mt-3 sm:mt-0 text-sm font-semibold text-[#d9a760] hover:text-[#e7be82] flex items-center space-x-1.5 transition-colors"
            >
              <span>Explore all new items</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
