import { expect, it } from "vitest";
import { filterCatalog, type CatalogProduct } from "../src/features/catalog/filter-catalog";

const base = {
  name: "Tea", category: { name: "Wellness", slug: "wellness" },
  images: [], reviews: [], variants: [{ stock: 0 }], description: "Masala blend",
  subtitle: null, packageSize: null, compareAtPrice: null, ingredients: null,
  isFeatured: false, isBestseller: false, isNewArrival: true,
};
const catalog: CatalogProduct[] = [
  { ...base, id: "1", slug: "tea", basePrice: 390 },
  { ...base, id: "2", slug: "dal", name: "Dal", basePrice: 480, description: "Organic",
    ingredients: "Lentils", isFeatured: true, isBestseller: true, isNewArrival: false, variants: [{ stock: 2 }] },
];
const list = (query: string) => filterCatalog(catalog, new URLSearchParams(query)).map(p => p.id);

it("combines category, stock, collection and case-insensitive search", () => {
  expect(list("category=wellness&q=lEnTiLs&inStock=true&collection=bestsellers")).toEqual(["2"]);
  expect(list("collection=new&inStock=true")).toEqual([]);
  expect(list("q=masala")).toEqual(["1"]);
  expect(list("category=protein")).toEqual([]);
});

it("sorts without changing the original catalog order", () => {
  expect(list("")).toEqual(["2", "1"]);
  expect(list("sort=price-asc")).toEqual(["1", "2"]);
  expect(list("sort=price-desc")).toEqual(["2", "1"]);
  expect(list("sort=newest")).toEqual(["1", "2"]);
});
