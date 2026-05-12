import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { collectionSchema } from "@/lib/validators";
import {
  collectionImageList,
  normalizeCollectionInput,
  syncLegacyFields,
} from "@/lib/collection-images";
import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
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
  const parsed = collectionSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  try {
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const p = parsed.data;
    const data: Prisma.CollectionUpdateInput = {};

    if (p.title !== undefined) data.title = p.title;
    if (p.slug !== undefined) data.slug = p.slug;
    if (p.description !== undefined) data.description = p.description;
    if (p.shopCategory !== undefined) data.shopCategory = p.shopCategory;
    if (p.sortOrder !== undefined) data.sortOrder = p.sortOrder;

    if (p.images !== undefined || p.image !== undefined || p.hoverImage !== undefined) {
      let urls: string[];
      if (p.images !== undefined && p.images.length > 0) {
        urls = normalizeCollectionInput({ images: p.images });
      } else if (p.image !== undefined || p.hoverImage !== undefined) {
        const cur = collectionImageList(existing);
        const next = [...cur];
        if (p.image !== undefined) next[0] = p.image;
        if (p.hoverImage !== undefined) next[1] = p.hoverImage;
        urls = next.map((x) => String(x ?? "").trim()).filter(Boolean);
        if (urls.length === 0) urls = ["/logo-viluxora.svg"];
      } else {
        urls = normalizeCollectionInput({ images: p.images ?? [] });
      }
      data.images = urls as Prisma.InputJsonValue;
      Object.assign(data, syncLegacyFields(urls));
    }

    // Replace selected products if provided
    if (p.productIds !== undefined) {
      const productIds = (p.productIds ?? []).map((s) => String(s).trim()).filter(Boolean);
      await prisma.collectionProduct.deleteMany({ where: { collectionId: id } });
      if (productIds.length > 0) {
        await prisma.collectionProduct.createMany({
          data: productIds.map((productId, idx) => ({
            collectionId: id,
            productId,
            sortOrder: idx,
          })),
          skipDuplicates: true,
        });
      }
    }

    const doc = await prisma.collection.update({
      where: { id },
      data,
    });
    const nextLinks = await prisma.collectionProduct.findMany({
      where: { collectionId: id },
      select: { productId: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    // Ensure storefront shows latest collection links immediately.
    revalidatePath("/collections");
    revalidatePath(`/collections/${existing.slug}`);
    revalidatePath(`/collections/${doc.slug}`);

    return NextResponse.json({ collection: doc, productIds: nextLinks.map((x) => x.productId) });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }
  const { id } = await params;
  try {
    const existing = await prisma.collection.findUnique({ where: { id } });
    await prisma.collection.delete({ where: { id } });
    revalidatePath("/collections");
    if (existing?.slug) revalidatePath(`/collections/${existing.slug}`);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
