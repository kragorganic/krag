import { cache } from "react";
import { cardSelect } from "@/lib/catalog";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { ProductView } from "@/features/catalog/ProductView";
import type { Metadata } from "next";


interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

const getProduct = cache((slug: string) =>
  getDb().product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: {
        select: {
          name: true, slug: true,
          products: {
            where: { isActive: true, slug: { not: slug } },
            take: 4,
            select: cardSelect,
          },
        },
      },
      images: { orderBy: { displayOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: { price: "asc" },
      },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  })
);

export async function generateMetadata(props: ProductPageProps): Promise<Metadata> {
  const { slug } = await props.params;

  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product Not Found | Krag Organic" };
  }

  return {
    title: `${product.name} | Krag Organic`,
    description: product.subtitle || product.description.slice(0, 150),
  };
}

export default async function ProductDetailPage(props: ProductPageProps) {
  const { slug } = await props.params;

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const { products: relatedProducts, ...category } = product.category;
  return <ProductView key={product.id} product={{ ...product, category }} relatedProducts={relatedProducts} />;
}
