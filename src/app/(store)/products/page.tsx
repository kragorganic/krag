import { connection } from "next/server";
import { Catalog } from "@/features/catalog/Catalog";
import { cardSelect } from "@/lib/catalog";
import { getDb } from "@/lib/db";

export default async function ProductsPage() {
  await connection();
  const [categories, catalog] = await Promise.all([
    getDb().category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    getDb().product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: { ...cardSelect, description: true, ingredients: true },
    }),
  ]);
  return <Catalog categories={categories} catalog={catalog} />;
}
