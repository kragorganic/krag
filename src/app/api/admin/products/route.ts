import { apiError } from "@/lib/api-error";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { productSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireAdmin();

    const products = await getDb().product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        variants: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    const categories = await getDb().category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: { id: true, name: true, slug: true },
    });
    return NextResponse.json({ success: true, products, categories });
  } catch (err: unknown) {
    return apiError(err, "Failed to fetch products");
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors, message: "Invalid product information" },
        { status: 400 }
      );
    }

    const { images, variants, ...prodData } = parsed.data;

    // Verify slug uniqueness
    const existing = await getDb().product.findUnique({
      where: { slug: prodData.slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "A product with this slug already exists." },
        { status: 400 }
      );
    }

    // Atomic creation
    const newProduct = await getDb().$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          ...prodData,
          images: {
            create: images.map((url, idx) => ({
              url,
              altText: `${prodData.name} image ${idx + 1}`,
              isPrimary: idx === 0,
              displayOrder: idx,
            })),
          },
          variants: {
            create: variants.map((v) => ({
              name: v.name,
              flavor: v.flavor,
              weight: v.weight,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock,
            })),
          },
        },
        include: {
          variants: true,
          images: true,
          category: true,
        },
      });

      // Audit log
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "CREATE_PRODUCT",
          entityType: "PRODUCT",
          entityId: created.id,
          details: JSON.stringify({ name: created.name, variantsCount: variants.length }),
        },
      });

      return created;
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (err: unknown) {
    console.error("Create product error:", err);
    return apiError(err, "Failed to create product");
  }
}
