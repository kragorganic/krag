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
      {/* Hero Section */}
      <section className="relative bg-[#0a0908] text-[#f5efe6] overflow-hidden border-b border-white/[0.07]">
        {/* Atmospheric radial spotlight & architectural grid */}
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#e7be82_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="absolute -top-24 right-1/4 w-[520px] h-[520px] rounded-full bg-[#d9a760]/[0.09] blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[420px] h-[360px] rounded-full bg-[#0d7a6f]/[0.07] blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left animate-fade-in-up">
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#d9a760]/10 border border-[#d9a760]/30 text-[#e7be82] text-[11px] font-semibold tracking-[0.14em] uppercase shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#d9a760]" />
                <span>Pure Himalayan &amp; Organic Nutrition</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight text-[#f5efe6] leading-[1.08]">
                Pure Botanical Nutrition. <br className="hidden sm:inline" />
                <span className="italic font-normal text-[#d9a760]">Built for Real Performance.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#b8afa2] max-w-2xl leading-relaxed mx-auto lg:mx-0">
                All-natural PROKAM chocolate pre-mixes, organic protein dal blends, authentic masala milk tea, and pure cold-filtered nutrition. Free from synthetic dyes, chemical fillers, or compromises.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
                <Link
                  href="/products"
                  className="w-full sm:w-auto px-8 py-4 bg-[#d9a760] text-[#110e0a] hover:bg-[#e7be82] font-bold text-sm rounded-xl transition-all shadow-[0_12px_32px_rgba(217,167,96,0.25)] flex items-center justify-center space-x-2 group btn-shimmer btn-press"
                >
                  <span>Shop All Products</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </Link>

                <Link
                  href="/products/prokam-chocolate-drink-pre-mix"
                  className="w-full sm:w-auto px-8 py-4 bg-white/[0.04] hover:bg-white/[0.08] text-[#f5efe6] border border-white/[0.14] font-semibold text-sm rounded-xl transition-all flex items-center justify-center btn-press hover:border-[#d9a760]/45 backdrop-blur-sm"
                >
                  Explore PROKAM &amp; Premixes
                </Link>
              </div>

              {/* Trust badges row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-white/[0.08] text-left">
                <div className="flex items-center space-x-2.5 group">
                  <ShieldCheck className="w-4 h-4 text-[#d9a760] flex-shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-[#b8afa2]">100% Nepali Natural</span>
                </div>
                <div className="flex items-center space-x-2.5 group">
                  <Leaf className="w-4 h-4 text-[#d9a760] flex-shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-[#b8afa2]">Zero Synthetic Dyes</span>
                </div>
                <div className="flex items-center space-x-2.5 group">
                  <Award className="w-4 h-4 text-[#d9a760] flex-shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-[#b8afa2]">High Natural Protein</span>
                </div>
                <div className="flex items-center space-x-2.5 group">
                  <Zap className="w-4 h-4 text-[#d9a760] flex-shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-[#b8afa2]">Free Delivery &gt; Rs. 3,500</span>
                </div>
              </div>
            </div>

            {/* Hero Image Showcase */}
            <div className="lg:col-span-5 relative animate-fade-in animation-delay-200">
              {/* Warm studio aura behind frame */}
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[#d9a760]/15 via-transparent to-[#0d7a6f]/10 blur-2xl pointer-events-none" />

              {/* Floating Badge Top Right */}
              <div className="absolute -top-3 -right-3 sm:-right-4 z-20 bg-[#d9a760] text-[#110e0a] px-4 py-2 rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.6)] font-bold text-[11px] uppercase tracking-wider flex items-center space-x-1.5 animate-float border border-[#f3e3be]/60">
                <Sparkles className="w-3.5 h-3.5 text-[#110e0a]" />
                <span>Made in Nepal</span>
              </div>

              <Link href="/products/prokam-chocolate-drink-pre-mix" className="block relative aspect-[4/5] sm:aspect-square max-w-md mx-auto rounded-3xl overflow-hidden border border-white/[0.14] shadow-[0_32px_64px_-20px_rgba(0,0,0,0.9)] bg-[#141210] group">
                <Image
                  src="/images/Prokam.jpeg"
                  alt="PROKAM All-Natural Chocolate Drink Pre-Mix and Protein"
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908] via-[#0a0908]/25 to-transparent" />

                {/* Floating Bottom Info Card */}
                <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-[#12100e]/85 backdrop-blur-xl border border-white/[0.12] shadow-xl animate-float-delayed">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d9a760]">
                      Featured Flagship Batch
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/25">
                      Parsa 02, Sarlahi
                    </span>
                  </div>
                  <p className="font-serif text-lg font-semibold text-[#f5efe6]">
                    PROKAM Chocolate Drink Pre-Mix
                  </p>
                  <p className="text-xs text-[#b8afa2] mt-1">
                    Nourishing Everyday The Natural Way &bull; Rich Chocolate Flavour
                  </p>
                </div>
              </Link>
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
  const [categories, products] = await Promise.all([
    getDb().category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    getDb().product.findMany({
      where: {
        isActive: true,
        OR: [{ isFeatured: true }, { isBestseller: true }, { isNewArrival: true }],
      },
      orderBy: { createdAt: "desc" },
      select: cardSelect,
    }),
  ]);
  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 4);
  const bestsellers = products.filter(p => p.isBestseller).slice(0, 4);
  const newArrivals = products.filter(p => p.isNewArrival).slice(0, 4);

  return (
    <>
      <HomeSectionScroll />
      {/* Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
              Curated Categories
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-1.5">
              Engineered by Purpose
            </h2>
          </div>
          <Link
            href="/products"
            className="mt-3 sm:mt-0 text-sm font-semibold text-[#d9a760] hover:text-[#e7be82] flex items-center space-x-1.5 transition-colors"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden atelier-card card-hover-lift flex flex-col"
            >
              <div className="relative aspect-4/3 bg-[#1b1815] overflow-hidden">
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 240px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#1b1815] text-[#d9a760]">
                    <Leaf className="w-8 h-8" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/90 via-[#0a0908]/20 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-[#f5efe6]">
                  <h3 className="font-serif text-base font-semibold leading-tight">
                    {cat.name}
                  </h3>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <p className="text-xs text-[#b8afa2] line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
                <div className="mt-3 text-xs font-semibold text-[#d9a760] flex items-center space-x-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Explore category</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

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
    </>
  );
}
