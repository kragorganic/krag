import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { postgresConfig } from "../src/lib/postgres";

if (!process.env.DIRECT_URL && existsSync(".env")) process.loadEnvFile(".env");
if (!process.env.DIRECT_URL) throw new Error("DIRECT_URL required to seed the database.");
const prisma = new PrismaClient({ adapter: new PrismaPg(postgresConfig(process.env.DIRECT_URL, 1)) });

async function main() {
  const settings = [
    { key: "store_name", value: "Krag Organic", description: "Official storefront name" },
    { key: "store_logo", value: "/images/krag-logo.jpeg", description: "Official brand logo" },
    { key: "store_tagline", value: "Pure botanical sports nutrition & clean supplements", description: "Store slogan" },
    { key: "store_email", value: "kragorganic@gmail.com", description: "Customer care email" },
    { key: "store_phone", value: "+977 9816840755", description: "Support phone number" },
    { key: "store_address", value: "Kathmandu Valley, Bagmati Province, Nepal", description: "Physical head office" },
    { key: "free_shipping_threshold", value: "3500", description: "Minimum order amount for free domestic delivery (NPR)" },
    { key: "standard_shipping_fee", value: "150", description: "Standard flat delivery rate across Nepal (NPR)" },
    { key: "express_shipping_fee", value: "300", description: "Express same/next day delivery fee in major cities (NPR)" },
    { key: "tax_rate_percent", value: "0", description: "VAT/Sales tax percentage included in prices" },
    { key: "announcement_bar", value: "Free Delivery across Nepal on orders over Rs. 3,500", description: "Top header marquee message" },
  ];

  for (const s of settings) {
    await prisma.storeSetting.upsert({ where: { key: s.key }, create: s, update: {} });
  }

  const categoriesData = [
    {
      name: "Protein Powder",
      slug: "protein-powder",
      description: "Grass-fed whey isolates and premium organic plant proteins formulated for clean lean muscle recovery.",
      image: null,
      displayOrder: 1,
    },
    {
      name: "Creatine & Strength",
      slug: "creatine",
      description: "Ultra-pure micronized creatine monohydrate and strength enhancers for power output and muscular endurance.",
      image: null,
      displayOrder: 2,
    },
    {
      name: "Pre-Workout & Energy",
      slug: "pre-workout",
      description: "Naturally caffeinated focus amplifiers, nitric oxide pumps, and clean energy with zero jitters or artificial dyes.",
      image: null,
      displayOrder: 3,
    },
    {
      name: "Recovery & Hydration",
      slug: "recovery",
      description: "Clean electrolyte mineral complexes and essential amino acids to accelerate tissue repair and combat fatigue.",
      image: null,
      displayOrder: 4,
    },
    {
      name: "Daily Wellness & Adaptogens",
      slug: "wellness",
      description: "Himalayan botanicals, organic Ashwagandha, and restorative vitality tonics for daily hormonal and immune balance.",
      image: null,
      displayOrder: 5,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({ where: { slug: cat.slug }, create: cat, update: {} });
    categoryMap.set(cat.slug, created.id);
  }

  const productsData = [
    // AUTHENTIC KRAG ORGANIC FLAGSHIP PRODUCTS
    {
      name: "PROKAM Chocolate Drink Pre-Mix & Protein",
      slug: "prokam-chocolate-drink-pre-mix",
      subtitle: "Nourishing Everyday, The Natural Way • Rich Chocolate Flavour",
      categoryId: categoryMap.get("protein-powder")!,
      description:
        "Nourishing everyday the natural way. PROKAM is an all-natural chocolate drink pre-mix and protein formulation packed with superior nutrition, sustained energy boost, and holistic wellness support. Crafted with rich chocolate flavour, wholesome macro-nutrients, and falcon vitality formula with zero synthetic dyes or preservatives.",
      ingredients: "Wholesome Protein Blend, Premium Cocoa Solids, Whole Grain Flours, Falcon Nutrition Complex, Natural Minerals and Vitamins.",
      suggestedUsage: "Mix 2 scoops (30g) in 200–250ml of warm or cold milk or water. Stir briskly or shake in a bottle until creamy and smooth. Enjoy once or twice daily.",
      allergens: "Contains Milk and Soy. 100% Natural, Preservative-Free.",
      packageSize: "200g",
      basePrice: 499,
      compareAtPrice: null,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      images: [
        "/images/Prokam.jpeg",
        "/images/prokam-detail.jpeg",
      ],
      variants: [
        { name: "Rich Chocolate / 200g", flavor: "Rich Chocolate", weight: "200g", sku: "PROKAM-CHOC-200G", price: 499, compareAtPrice: null, stock: 50 },
      ],
    },
  ];

  for (const item of productsData) {
    const { images, variants, ...prodData } = item;

    // Nested writes keep a new product and all its variants atomic.
    await prisma.product.upsert({
      where: { slug: prodData.slug },
      update: {},
      create: {
        ...prodData,
        images: {
          create: images.map((url, displayOrder) => ({
            url,
            displayOrder,
            isPrimary: displayOrder === 0,
            altText: prodData.name,
          })),
        },
        variants: {
          create: variants,
        },
      },
    });
  }
  console.log("Store defaults installed. Confirm prices and stock in the admin dashboard.");
}

main()
  .catch(() => {
    console.error("Could not initialize the store. Check the database connection and migrations.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
