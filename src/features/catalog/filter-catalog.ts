import type { Prisma } from "@prisma/client";
import type { cardSelect } from "@/lib/catalog";

export type CatalogProduct = Prisma.ProductGetPayload<{
  select: typeof cardSelect & { description: true; ingredients: true };
}>;

// The server supplies active products, newest first. Filter a copy so clearing
// a sort restores the original order without another round trip.
export function filterCatalog(catalog: CatalogProduct[], params: Pick<URLSearchParams, "get">) {
  const category = params.get("category");
  const collection = params.get("collection");
  const inStock = params.get("inStock") === "true";
  const query = params.get("q")?.trim().toLowerCase();
  const matches = catalog.filter(product => {
    if (category && product.category.slug !== category) return false;
    if (collection === "new" && !product.isNewArrival) return false;
    if (collection === "bestsellers" && !product.isBestseller) return false;
    if (inStock && !product.variants.some(v => v.stock > 0)) return false;
    return !query || [product.name, product.subtitle, product.description, product.ingredients]
      .some(value => value?.toLowerCase().includes(query));
  });

  switch (params.get("sort")) {
    case "price-asc": return matches.sort((a, b) => a.basePrice - b.basePrice);
    case "price-desc": return matches.sort((a, b) => b.basePrice - a.basePrice);
    case "newest": return matches;
    default: return matches.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
}
