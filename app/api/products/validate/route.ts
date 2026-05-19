import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  productIds: z.array(z.string().min(1)).max(80),
});

/** Returns product IDs that still exist (for cart / localStorage cleanup). */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const ids = [...new Set(parsed.data.productIds)];
  if (ids.length === 0) {
    return NextResponse.json({ validProductIds: [] as string[] });
  }

  const rows = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });

  return NextResponse.json({ validProductIds: rows.map((r) => r.id) });
}
