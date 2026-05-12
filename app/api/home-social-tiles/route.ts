import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminFromRequest } from "@/lib/auth-helpers";
import { homeSocialTilesUpsertSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.homeSocialTile.findMany({ orderBy: { slot: "asc" } });
    return NextResponse.json({
      tiles: rows.map((r) => ({ id: r.id, slot: r.slot, image: r.image, alt: r.alt })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminFromRequest(req);
  if (auth.error === "ServerError") {
    return NextResponse.json(
      { error: "Cannot verify login. Check NEXTAUTH_SECRET on the server." },
      { status: 503 }
    );
  }
  if (auth.error === "Forbidden" || auth.error === "Unauthorized") {
    return NextResponse.json(
      { error: auth.error === "Forbidden" ? "Forbidden" : "Not signed in." },
      { status: auth.error === "Forbidden" ? 403 : 401 }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = homeSocialTilesUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const slots = new Set<number>();
  for (const t of parsed.data.tiles) {
    if (slots.has(t.slot)) {
      return NextResponse.json({ error: "Duplicate slot" }, { status: 400 });
    }
    slots.add(t.slot);
  }

  const tiles = await prisma.$transaction(async (tx) => {
    const out = [];
    for (const t of parsed.data.tiles) {
      const row = await tx.homeSocialTile.upsert({
        where: { slot: t.slot },
        create: { slot: t.slot, image: t.image.trim(), alt: (t.alt ?? "").trim() },
        update: { image: t.image.trim(), alt: (t.alt ?? "").trim() },
      });
      out.push({ id: row.id, slot: row.slot, image: row.image, alt: row.alt });
    }
    return out.sort((a, b) => a.slot - b.slot);
  });

  try {
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
  } catch (e) {
    console.warn("[api/home-social-tiles] revalidatePath skipped:", e);
  }

  return NextResponse.json({ tiles });
}

