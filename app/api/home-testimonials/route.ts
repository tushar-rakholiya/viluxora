import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { homeTestimonialCreateSchema } from "@/lib/validators";

export async function GET() {
  try {
    const rows = await prisma.homeTestimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({
      testimonials: rows.map((r) => ({
        _id: r.id,
        id: r.id,
        quote: r.quote,
        author: r.author,
        image: r.image,
        stars: r.stars,
        sortOrder: r.sortOrder,
      })),
    });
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
  const parsed = homeTestimonialCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const d = parsed.data;
  const created = await prisma.homeTestimonial.create({
    data: {
      quote: d.quote.trim(),
      author: d.author.trim(),
      image: d.image.trim(),
      stars: d.stars ?? 5,
      sortOrder: d.sortOrder ?? 0,
    },
  });
  return NextResponse.json({
    testimonial: {
      _id: created.id,
      id: created.id,
      quote: created.quote,
      author: created.author,
      image: created.image,
      stars: created.stars,
      sortOrder: created.sortOrder,
    },
  });
}
