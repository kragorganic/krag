import type { Prisma } from "@prisma/client";

// Keep private review fields and inventory details out of card payloads.
export const cardSelect = {
  id: true, name: true, slug: true, subtitle: true, packageSize: true,
  basePrice: true, compareAtPrice: true,
  isFeatured: true, isBestseller: true, isNewArrival: true,
  category: { select: { name: true, slug: true } },
  images: {
    orderBy: { displayOrder: "asc" }, take: 2,
    select: { url: true, altText: true },
  },
  variants: { where: { isActive: true }, select: { stock: true } },
  reviews: { where: { isApproved: true }, select: { rating: true } },
} satisfies Prisma.ProductSelect;
