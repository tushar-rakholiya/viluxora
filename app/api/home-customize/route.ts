import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminFromRequest } from "@/lib/auth-helpers";
import { homeCustomizeUpsertSchema } from "@/lib/validators";
import { normalizeAdminImageUrl } from "@/lib/admin-image-url";
import { FALLBACK_HOME_CUSTOMIZE } from "@/lib/data/home-customize-constants";

export const dynamic = "force-dynamic";

function toPayload(
  priceStarting: number,
  rows: { id: string; image: string; alt: string; sortOrder: number }[],
) {
  return {
    priceStarting,
    slides: rows.map((r) => ({
      id: r.id,
      src: normalizeAdminImageUrl(r.image),
      alt: r.alt,
      sortOrder: r.sortOrder,
    })),
  };
}

export async function GET() {
  try {
    const [settings, rows] = await Promise.all([
      prisma.homeCustomizeSetting.findUnique({ where: { id: "main" } }),
      prisma.homeCustomizeSlide.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    const priceStarting = settings?.priceStarting ?? FALLBACK_HOME_CUSTOMIZE.priceStarting;
    if (rows.length === 0) {
      return NextResponse.json({
        priceStarting,
        slides: FALLBACK_HOME_CUSTOMIZE.slides.map((s, i) => ({
          id: s.id,
          src: s.src,
          alt: s.alt,
          sortOrder: i,
        })),
        fromFallback: true,
      });
    }

    return NextResponse.json(toPayload(priceStarting, rows));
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
      { status: 503 },
    );
  }
  if (auth.error === "Forbidden" || auth.error === "Unauthorized") {
    return NextResponse.json(
      { error: auth.error === "Forbidden" ? "Forbidden" : "Not signed in." },
      { status: auth.error === "Forbidden" ? 403 : 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = homeCustomizeUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { priceStarting, slides } = parsed.data;
  const keptIds = new Set<string>();

  const saved = await prisma.$transaction(async (tx) => {
    await tx.homeCustomizeSetting.upsert({
      where: { id: "main" },
      create: { id: "main", priceStarting },
      update: { priceStarting },
    });

    const existing = await tx.homeCustomizeSlide.findMany({ select: { id: true } });
    const existingIds = new Set(existing.map((r) => r.id));

    const out: { id: string; image: string; alt: string; sortOrder: number }[] = [];

    for (let i = 0; i < slides.length; i++) {
      const s = slides[i]!;
      const image = normalizeAdminImageUrl(s.image.trim());
      const alt = (s.alt ?? "").trim();
      const sortOrder = i;
      const id = s.id?.trim();

      if (id && existingIds.has(id)) {
        const row = await tx.homeCustomizeSlide.update({
          where: { id },
          data: { image, alt, sortOrder },
        });
        keptIds.add(row.id);
        out.push(row);
      } else {
        const row = await tx.homeCustomizeSlide.create({
          data: { image, alt, sortOrder },
        });
        keptIds.add(row.id);
        out.push(row);
      }
    }

    const toDelete = existing.filter((r) => !keptIds.has(r.id)).map((r) => r.id);
    if (toDelete.length > 0) {
      await tx.homeCustomizeSlide.deleteMany({ where: { id: { in: toDelete } } });
    }

    return out.sort((a, b) => a.sortOrder - b.sortOrder);
  });

  try {
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
  } catch (e) {
    console.warn("[api/home-customize] revalidatePath skipped:", e);
  }

  return NextResponse.json(toPayload(priceStarting, saved));
}
