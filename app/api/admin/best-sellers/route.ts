import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

const putSchema = z.object({
  /** Product ids to show on the homepage “Best sellers” strip (order preserved by updatedAt on save). */
  productIds: z.array(z.string().min(1)).max(64),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        bestSeller: true,
      },
    });
    return NextResponse.json({ products });
  } catch (e) {
    console.error("[admin/best-sellers GET]", e);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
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

  const parsed = putSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { productIds } = parsed.data;

  try {
    await prisma.$transaction([
      prisma.product.updateMany({ data: { bestSeller: false } }),
      ...(productIds.length > 0
        ? [
            prisma.product.updateMany({
              where: { id: { in: productIds } },
              data: { bestSeller: true },
            }),
          ]
        : []),
    ]);
    revalidatePath("/", "page");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, count: productIds.length });
  } catch (e) {
    console.error("[admin/best-sellers PUT]", e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
