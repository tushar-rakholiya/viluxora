import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function normalizePlacement(raw: string | null): "TOP" | "SECONDARY" | "ALL" {
  const v = (raw ?? "").toUpperCase().trim();
  if (v === "TOP") return "TOP";
  if (v === "SECONDARY") return "SECONDARY";
  return "ALL";
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const placement = normalizePlacement(url.searchParams.get("placement"));

    const rows = await prisma.offer.findMany({
      where: {
        enabled: true,
        ...(placement === "ALL" ? {} : { placement }),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({
      offers: rows.map((o) => ({
        id: o.id,
        placement: o.placement,
        text: o.text,
        href: o.href ?? null,
        sortOrder: o.sortOrder,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

