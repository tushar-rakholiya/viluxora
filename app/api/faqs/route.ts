import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { faqCreateSchema } from "@/lib/validators";

export async function GET() {
  try {
    const rows = await prisma.faq.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({
      faqs: rows.map((r) => ({
        _id: r.id,
        id: r.id,
        question: r.question,
        answer: r.answer,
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

  const parsed = faqCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const d = parsed.data;
  const created = await prisma.faq.create({
    data: {
      question: d.question.trim(),
      answer: d.answer.trim(),
      sortOrder: d.sortOrder ?? 0,
    },
  });

  return NextResponse.json({
    faq: {
      _id: created.id,
      id: created.id,
      question: created.question,
      answer: created.answer,
      sortOrder: created.sortOrder,
    },
  });
}

