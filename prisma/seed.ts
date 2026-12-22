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
      image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80",
      displayOrder: 1,
    },
    {
      name: "Creatine & Strength",
      slug: "creatine",
      description: "Ultra-pure micronized creatine monohydrate and strength enhancers for power output and muscular endurance.",
      image: "https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80",
      displayOrder: 2,
    },
    {
      name: "Pre-Workout & Energy",
      slug: "pre-workout",
      description: "Naturally caffeinated focus amplifiers, nitric oxide pumps, and clean energy with zero jitters or artificial dyes.",
      image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80",
      displayOrder: 3,
    },
    {
      name: "Recovery & Hydration",
      slug: "recovery",
      description: "Clean electrolyte mineral complexes and essential amino acids to accelerate tissue repair and combat fatigue.",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
      displayOrder: 4,
    },
    {
      name: "Daily Wellness & Adaptogens",
      slug: "wellness",
      description: "Himalayan botanicals, organic Ashwagandha, and restorative vitality tonics for daily hormonal and immune balance.",
      image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80",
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
      packageSize: "500g Tub / 1kg Tub",
      basePrice: 1850,
      compareAtPrice: 2200,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      images: [
        "/images/Prokam.jpeg",
        "/images/prokam-detail.jpeg",
      ],
      variants: [
        { name: "Rich Chocolate / 500g Tub", flavor: "Rich Chocolate", weight: "500g", sku: "PROKAM-CHOC-500G", price: 1850, compareAtPrice: 2200, stock: 0 },
        { name: "Rich Chocolate / 1kg Tub", flavor: "Rich Chocolate", weight: "1kg", sku: "PROKAM-CHOC-1KG", price: 3400, compareAtPrice: 3950, stock: 0 },
      ],
    },
    {
      name: "KRAG Organic Dal Pre Mix",
      slug: "krag-organic-dal-pre-mix",
      subtitle: "Goodness of Dal in Every Bowl • Natural, Nutritious, Delicious",
      categoryId: categoryMap.get("wellness")!,
      description:
        "Goodness of dal in every bowl. KRAG Organic Dal Pre Mix is packed with high protein, rich in fiber, 100% natural, and made with zero preservatives. Made in Nepal (Parsa 02, Sarlahi) with premium slow-roasted lentils and indigenous spices for an authentic, nutritious, and comforting daily meal.",
      ingredients: "Roasted moong dal powder, Roasted masoor dal powder, Roasted toor dal powder, Cumin powder, Coriander powder, Turmeric powder, Himalayan salt, Red chilli powder.",
      suggestedUsage: "Add 50g of Dal Pre Mix to 250–300ml of water. Mix well and cook for a few minutes until desired consistency is achieved. Simple ingredients, great taste!",
      allergens: "100% Plant-Based, No Preservatives, Gluten-Free.",
      packageSize: "400g Pouch / 800g Family Pack",
      basePrice: 480,
      compareAtPrice: 550,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      images: [
        "/images/dal-pre-mix.jpeg",
      ],
      variants: [
        { name: "Traditional Blend / 400g Pouch", flavor: "Traditional Blend", weight: "400g", sku: "DAL-PREMIX-400G", price: 480, compareAtPrice: 550, stock: 0 },
        { name: "Traditional Blend / 800g Family Pack", flavor: "Traditional Blend", weight: "800g", sku: "DAL-PREMIX-800G", price: 890, compareAtPrice: 1050, stock: 0 },
      ],
    },
    {
      name: "KRAG Organic Milk Tea Premix",
      slug: "krag-organic-milk-tea-premix",
      subtitle: "Classic Masala Tea • Rich Aroma, Smooth Taste",
      categoryId: categoryMap.get("wellness")!,
      description:
        "Good things in every cup. KRAG Milk Tea Premix Classic Masala Tea offers authentic Nepali tea flavour, rich aroma, and smooth taste crafted with pure ingredients. Infused with natural cardamom, ginger, cinnamon, and cloves to give you an invigorating, antioxidant-rich tea ritual in less than 2 minutes.",
      ingredients: "Tea powder, Dairy milk powder, Sugar, Natural Spices (Cinnamon, Cardamom, Ginger, Cloves).",
      suggestedUsage: "Boil 100ml of premix in 160ml of water for 1 minute. Strain it into your favorite cup and enjoy.",
      allergens: "Contains Dairy Milk Powder. 100% Natural Ingredients, No Artificial Flavors.",
      packageSize: "200g (20 Pouches of 10g Each)",
      basePrice: 390,
      compareAtPrice: 450,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      images: [
        "/images/milk-tea.jpeg",
      ],
      variants: [
        { name: "Classic Masala / 200g (20 Pouches)", flavor: "Classic Masala", weight: "200g", sku: "TEA-MASALA-200G", price: 390, compareAtPrice: 450, stock: 0 },
        { name: "Classic Masala / Twin Pack (40 Pouches)", flavor: "Classic Masala", weight: "400g", sku: "TEA-MASALA-400G", price: 740, compareAtPrice: 850, stock: 0 },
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
