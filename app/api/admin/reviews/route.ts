import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: 403 });

  const rows = await prisma.review.findMany({
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: { product: { select: { name: true, slug: true } } },
  });

  return NextResponse.json({
    reviews: rows.map((r) => ({
      id: r.id,
      productId: r.productId,
      productName: r.product.name,
      productSlug: r.product.slug,
      rating: r.rating,
      comment: r.comment,
      email: r.email,
      displayName: r.displayName,
      anonymous: r.anonymous,
      image: r.image ?? null,
      approved: r.approved,
      featureRequested: r.featureRequested,
      featured: r.featured,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: Request) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const o = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const id = String(o.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const data: { approved?: boolean; featured?: boolean } = {};
  if (typeof o.approved === "boolean") data.approved = o.approved;
  if (typeof o.featured === "boolean") data.featured = o.featured;

  const updated = await prisma.review.update({
    where: { id },
    data,
  });

  if (typeof o.approved === "boolean" || typeof o.featured === "boolean") {
    revalidatePath("/");
  }

  return NextResponse.json({
    review: {
      id: updated.id,
      approved: updated.approved,
      featured: updated.featured,
    },
  });
}

export async function DELETE(req: Request) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const o = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const id = String(o.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    await prisma.review.delete({ where: { id } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

