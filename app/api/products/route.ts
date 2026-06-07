import { NextResponse } from "next/server";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { productCreateSchema } from "@/lib/validators";
import { normalizeProductPayloadForValidation } from "@/lib/normalize-product-payload";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";
import { buildProductWhere, sortOrderFromParam } from "@/lib/prisma-products";
import { productToClient } from "@/lib/serialize";
import type { Prisma } from "@prisma/client";
import { notifyNewsletterSubscribersOfNewProduct } from "@/lib/notify-newsletter-subscribers";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const where = await buildProductFilterFromRequest(searchParams);
    const orderBy = sortOrderFromParam(searchParams.get("sort"));
    const products = await prisma.product.findMany({
      where,
      orderBy,
    });
    return NextResponse.json({ products: products.map(productToClient) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

async function buildProductFilterFromRequest(
  searchParams: URLSearchParams
): Promise<Prisma.ProductWhereInput> {
  return buildProductWhere({
    category: searchParams.get("category"),
    q: searchParams.get("q"),
    color: searchParams.get("color"),
    colors: searchParams.get("colors"),
    design: searchParams.get("design"),
    minPrice: searchParams.get("minPrice"),
    maxPrice: searchParams.get("maxPrice"),
    featured: searchParams.get("featured"),
  });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = productCreateSchema.safeParse(normalizeProductPayloadForValidation(body));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const baseSlugRaw = data.slug?.trim() || data.name;
  const baseSlug = slugify(baseSlugRaw);

  let slug = baseSlug;
  let n = 1;
  try {
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${n++}`;
    }

    const imgs = (data.images ?? []).filter(Boolean);
    const imagesJson =
      imgs.length > 0 ? imgs : ["/logo-viluxora.svg"];

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        price: data.price,
        images: imagesJson as Prisma.InputJsonValue,
        description: data.description ?? "",
        category: data.category ?? "Press-On Nails",
        stock: data.stock ?? 999_999,
        featured: data.featured ?? false,
        bestSeller: data.bestSeller ?? false,
        colorSlugs: (data.colorSlugs ?? []) as Prisma.InputJsonValue,
        occasionSlugs: (data.occasionSlugs ?? []) as Prisma.InputJsonValue,
        keywordSlugs: (data.keywordSlugs ?? []) as Prisma.InputJsonValue,
        typeSlugs: (data.typeSlugs ?? []) as Prisma.InputJsonValue,
        nailDesign: data.nailDesign ?? "",
        badge: data.badge ?? "",
        b1g1: data.b1g1 ?? false,
        enabledShapes: (data.enabledShapes ?? []) as Prisma.InputJsonValue,
        enabledSizes: (data.enabledSizes ?? []) as Prisma.InputJsonValue,
        excludedShapeSlugs: (data.excludedShapeSlugs ?? []) as Prisma.InputJsonValue,
        excludedSizeSlugs: (data.excludedSizeSlugs ?? []) as Prisma.InputJsonValue,
        extraShapes: (data.extraShapes ?? []) as Prisma.InputJsonValue,
        extraSizes: (data.extraSizes ?? []) as Prisma.InputJsonValue,
        relatedProductIds: (data.relatedProductIds ?? []) as Prisma.InputJsonValue,
        careContent: data.careContent ?? "",
        faqContent: data.faqContent ?? "",
        longLastingContent: data.longLastingContent ?? "",
        reusableAccordionContent: data.reusableAccordionContent ?? "",
        shippingContent: data.shippingContent ?? "",
        featureLabels: (data.featureLabels ?? []) as Prisma.InputJsonValue,
        prepaidCouponCode: data.prepaidCouponCode ?? "PREPAID100",
        prepaidOfferText:
          data.prepaidOfferText?.trim() ||
          "Save an extra ₹100 on prepaid orders.",
        saleEndsAt: data.saleEndsAt ? new Date(data.saleEndsAt) : undefined,
        highlightCod: data.highlightCod ?? true,
        highlightReusableChip: data.highlightReusableChip ?? true,
        highlightPrepaidLine: data.highlightPrepaidLine ?? true,
        highlightEasyReplace: data.highlightEasyReplace ?? true,
        highlightFreeDelivery: data.highlightFreeDelivery ?? true,
        highlightSalonQuality: data.highlightSalonQuality ?? true,
      },
    });

    after(() =>
      notifyNewsletterSubscribersOfNewProduct({
        name: product.name,
        slug: product.slug,
        price: product.price,
      }).catch((err) => console.error("[newsletter] product announcement", err)),
    );

    return NextResponse.json({ product: productToClient(product) });
  } catch (e) {
    console.error("POST /api/products", e);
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
        error: `Could not save the product. Check that MySQL is running and DATABASE_URL matches your .env / .env.local.${devHint}`,
      },
      { status: 500 }
    );
  }
}
