import { apiError } from "@/lib/api-error";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { productSchema } from "@/lib/validations";

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await props.params;

    const product = await getDb().product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
  } catch (err: unknown) {
    return apiError(err, "Failed to load product");
  }
}

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await props.params;
    const body = await req.json();

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors, message: "Invalid product information" },
        { status: 400 }
      );
    }

    const { images, variants, ...prodData } = parsed.data;

    const updated = await getDb().$transaction(async (tx) => {
      // 1. Update basic product details
      const prod = await tx.product.update({
        where: { id },
        data: prodData,
      });

      // 2. Refresh images
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: images.map((url, idx) => ({
          productId: id,
          url,
          altText: `${prodData.name} image ${idx + 1}`,
          isPrimary: idx === 0,
          displayOrder: idx,
        })),
      });

      // 3. Upsert or update variants
      for (const v of variants) {
        if (v.id) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: {
              name: v.name,
              flavor: v.flavor,
              weight: v.weight,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              name: v.name,
              flavor: v.flavor,
              weight: v.weight,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock,
            },
          });
        }
      }

      // 4. Audit Log
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "UPDATE_PRODUCT",
          entityType: "PRODUCT",
          entityId: id,
          details: JSON.stringify({ name: prod.name, updatedFields: Object.keys(prodData) }),
        },
      });

      return prod;
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (err: unknown) {
    console.error("Update product error:", err);
    return apiError(err, "Failed to update product");
  }
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await props.params;
    const mode = req.nextUrl.searchParams.get("mode");

    if (mode === "archive") {
      const archived = await getDb().product.update({
        where: { id },
        data: { isActive: false },
      });

      await getDb().auditLog.create({
        data: {
          adminId: admin.id,
          action: "ARCHIVE_PRODUCT",
          entityType: "PRODUCT",
          entityId: id,
          details: JSON.stringify({ name: archived.name }),
        },
      });

      return NextResponse.json({ success: true, message: "Product archived successfully" });
    }

    const existing = await getDb().product.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    await getDb().$transaction(async (tx) => {
      // Preserve historical order item snapshots before removing the product and its variants.
      await tx.orderItem.updateMany({
        where: {
          OR: [
            { productId: id },
            { variant: { productId: id } },
          ],
        },
        data: {
          productId: null,
          productVariantId: null,
        },
      });

      await tx.product.delete({ where: { id } });

      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "DELETE_PRODUCT",
          entityType: "PRODUCT",
          entityId: id,
          details: JSON.stringify({ name: existing.name }),
        },
      });
    });

    return NextResponse.json({ success: true, message: "Product removed successfully" });
  } catch (err: unknown) {
    return apiError(err, "Failed to remove product");
  }
}
