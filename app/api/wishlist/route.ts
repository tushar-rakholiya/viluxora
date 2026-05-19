import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { productToClient } from "@/lib/serialize";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.wishlist.findMany({
    where: { userId: session!.user.id },
    select: { productId: true },
  });
  const ids = rows.map((r) => r.productId);
  if (ids.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
  });

  const validIds = new Set(products.map((p) => p.id));
  const staleIds = ids.filter((id) => !validIds.has(id));
  if (staleIds.length > 0) {
    await prisma.wishlist.deleteMany({
      where: { userId: session!.user.id, productId: { in: staleIds } },
    });
  }

  return NextResponse.json({ products: products.map(productToClient) });
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth();
  if (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const productId = (body as { productId?: string }).productId?.trim();
  if (!productId) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const exists = await prisma.product.findUnique({ where: { id: productId } });
  if (!exists) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  try {
    await prisma.wishlist.create({
      data: {
        userId: session!.user.id,
        productId,
      },
    });
  } catch (e: unknown) {
    const code = (e as { code?: string }).code;
    if (code !== "P2002") throw e;
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { session, error } = await requireAuth();
  if (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);

  if (searchParams.get("all") === "1") {
    await prisma.wishlist.deleteMany({
      where: { userId: session!.user.id },
    });
    return NextResponse.json({ ok: true });
  }

  const productId = searchParams.get("productId")?.trim();
  if (!productId) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  await prisma.wishlist.deleteMany({
    where: {
      userId: session!.user.id,
      productId,
    },
  });
  return NextResponse.json({ ok: true });
}
