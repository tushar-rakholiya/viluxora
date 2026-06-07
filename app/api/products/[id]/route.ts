import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productUpdateSchema } from "@/lib/validators";
import { normalizeProductPayloadForValidation } from "@/lib/normalize-product-payload";
import { requireAdmin } from "@/lib/auth-helpers";
import { requireAdminRoute } from "@/lib/admin-route-auth";
import { jsonFromPrismaDeleteError } from "@/lib/prisma-mutation-error";
import { slugify } from "@/lib/slug";
import { productToClient } from "@/lib/serialize";
import type { Prisma } from "@prisma/client";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ product: productToClient(product) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = productUpdateSchema.safeParse(normalizeProductPayloadForValidation(body));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const u = parsed.data;
  const data: Prisma.ProductUpdateInput = {};

  if (u.name !== undefined) data.name = u.name;
  if (u.price !== undefined) data.price = u.price;
  if (u.images !== undefined) data.images = u.images as Prisma.InputJsonValue;
  if (u.description !== undefined) data.description = u.description;
  if (u.category !== undefined) data.category = u.category;
  if (u.stock !== undefined) data.stock = u.stock;
  if (u.featured !== undefined) data.featured = u.featured;
  if (u.bestSeller !== undefined) data.bestSeller = u.bestSeller;
  if (u.colorSlugs !== undefined) data.colorSlugs = u.colorSlugs as Prisma.InputJsonValue;
  if (u.occasionSlugs !== undefined) data.occasionSlugs = u.occasionSlugs as Prisma.InputJsonValue;
  if (u.keywordSlugs !== undefined) data.keywordSlugs = u.keywordSlugs as Prisma.InputJsonValue;
  if (u.typeSlugs !== undefined) data.typeSlugs = u.typeSlugs as Prisma.InputJsonValue;
  if (u.nailDesign !== undefined) data.nailDesign = u.nailDesign;
  if (u.badge !== undefined) data.badge = u.badge;
  if (u.b1g1 !== undefined) data.b1g1 = u.b1g1;
  if (u.enabledShapes !== undefined) data.enabledShapes = u.enabledShapes as Prisma.InputJsonValue;
  if (u.enabledSizes !== undefined) data.enabledSizes = u.enabledSizes as Prisma.InputJsonValue;
  if (u.excludedShapeSlugs !== undefined) data.excludedShapeSlugs = u.excludedShapeSlugs as Prisma.InputJsonValue;
  if (u.excludedSizeSlugs !== undefined) data.excludedSizeSlugs = u.excludedSizeSlugs as Prisma.InputJsonValue;
  if (u.extraShapes !== undefined) data.extraShapes = u.extraShapes as Prisma.InputJsonValue;
  if (u.extraSizes !== undefined) data.extraSizes = u.extraSizes as Prisma.InputJsonValue;
  if (u.relatedProductIds !== undefined) data.relatedProductIds = u.relatedProductIds as Prisma.InputJsonValue;
  if (u.careContent !== undefined) data.careContent = u.careContent;
  if (u.faqContent !== undefined) data.faqContent = u.faqContent;
  if (u.longLastingContent !== undefined) data.longLastingContent = u.longLastingContent;
  if (u.reusableAccordionContent !== undefined)
    data.reusableAccordionContent = u.reusableAccordionContent;
  if (u.shippingContent !== undefined) data.shippingContent = u.shippingContent;
  if (u.highlightCod !== undefined) data.highlightCod = u.highlightCod;
  if (u.highlightReusableChip !== undefined) data.highlightReusableChip = u.highlightReusableChip;
  if (u.highlightPrepaidLine !== undefined) data.highlightPrepaidLine = u.highlightPrepaidLine;
  if (u.highlightEasyReplace !== undefined) data.highlightEasyReplace = u.highlightEasyReplace;
  if (u.highlightFreeDelivery !== undefined) data.highlightFreeDelivery = u.highlightFreeDelivery;
  if (u.highlightSalonQuality !== undefined) data.highlightSalonQuality = u.highlightSalonQuality;
  if (u.featureLabels !== undefined) data.featureLabels = u.featureLabels as Prisma.InputJsonValue;
  if (u.prepaidCouponCode !== undefined) data.prepaidCouponCode = u.prepaidCouponCode;
  if (u.prepaidOfferText !== undefined) data.prepaidOfferText = u.prepaidOfferText;
  if (u.saleEndsAt !== undefined) {
    data.saleEndsAt =
      u.saleEndsAt === null ? null : u.saleEndsAt ? new Date(u.saleEndsAt) : null;
  }

  let slugToSet: string | undefined;
  if (u.slug !== undefined && u.slug.trim()) {
    slugToSet = slugify(u.slug.trim());
  } else if (u.name !== undefined && u.slug === undefined) {
    slugToSet = slugify(u.name);
  }
  if (slugToSet !== undefined) {
    let slug = slugToSet;
    let n = 1;
    while (await prisma.product.findFirst({ where: { slug, NOT: { id } } })) {
      slug = `${slugToSet}-${n++}`;
    }
    data.slug = slug;
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ product: productToClient(product) });
  } catch (e) {
    console.error("PUT /api/products/[id]", e);
    const msg = e instanceof Error ? e.message : String(e);
    const devHint = process.env.NODE_ENV === "development" ? ` (${msg.slice(0, 400)})` : "";
    if (/Data too long|value too long|P2000/i.test(msg)) {
      return NextResponse.json(
        {
          error:
            "Could not save: some text is longer than the database column allows. Run `npx prisma db push` against this DATABASE_URL (or apply your migrations), then try again.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        error: `Could not update the product. Check that MySQL is running and DATABASE_URL matches your .env / .env.local.${devHint}`,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireAdminRoute(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  try {
    await prisma.$transaction([
      prisma.collectionProduct.deleteMany({ where: { productId: id } }),
      prisma.wishlist.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } }),
    ]);
  } catch (e) {
    const { status, error } = jsonFromPrismaDeleteError(e, "Product");
    console.error("[DELETE /api/products/:id]", id, e);
    return NextResponse.json({ error }, { status });
  }
  return NextResponse.json({ ok: true });
}
