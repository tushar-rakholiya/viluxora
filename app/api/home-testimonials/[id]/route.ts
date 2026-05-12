import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { homeTestimonialUpdateSchema } from "@/lib/validators";

type Params = { params: Promise<{ id: string }> };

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
  const parsed = homeTestimonialUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const u = parsed.data;
  const existing = await prisma.homeTestimonial.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const updated = await prisma.homeTestimonial.update({
    where: { id },
    data: {
      ...(u.quote !== undefined ? { quote: u.quote.trim() } : {}),
      ...(u.author !== undefined ? { author: u.author.trim() } : {}),
      ...(u.image !== undefined ? { image: u.image.trim() } : {}),
      ...(u.stars !== undefined ? { stars: u.stars } : {}),
      ...(u.sortOrder !== undefined ? { sortOrder: u.sortOrder } : {}),
    },
  });
  return NextResponse.json({
    testimonial: {
      _id: updated.id,
      id: updated.id,
      quote: updated.quote,
      author: updated.author,
      image: updated.image,
      stars: updated.stars,
      sortOrder: updated.sortOrder,
    },
  });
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
    await prisma.homeTestimonial.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
