import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { collectionSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";
import { normalizeCollectionInput, syncLegacyFields } from "@/lib/collection-images";
import type { Prisma } from "@prisma/client";

export async function GET() {
  try {
    const items = await prisma.collection.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
    return NextResponse.json({ collections: items });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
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
  const parsed = collectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.title);
  const urls = normalizeCollectionInput(parsed.data);
  const { image, hoverImage } = syncLegacyFields(urls);

  const created = await prisma.collection.create({
    data: {
      title: parsed.data.title,
      slug,
      images: urls as Prisma.InputJsonValue,
      image,
      hoverImage,
      description: parsed.data.description ?? "",
      shopCategory: parsed.data.shopCategory,
      sortOrder: parsed.data.sortOrder ?? 0,
    },
  });

  const productIds = (parsed.data.productIds ?? []).map((s) => s.trim()).filter(Boolean);
  if (productIds.length > 0) {
    await prisma.collectionProduct.createMany({
      data: productIds.map((productId, idx) => ({
        collectionId: created.id,
        productId,
        sortOrder: idx,
      })),
      skipDuplicates: true,
    });
  }

  return NextResponse.json({ collection: { ...created, _id: created.id, productIds } });
}
