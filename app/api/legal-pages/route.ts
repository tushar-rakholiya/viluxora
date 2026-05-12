import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminFromRequest } from "@/lib/auth-helpers";
import { legalPageUpsertSchema } from "@/lib/validators";
import { LEGAL_PAGE_SLUGS } from "@/lib/site-legal-pages";

export const dynamic = "force-dynamic";

function tryRevalidateLegalPagesCaches() {
  try {
    revalidateTag("legal-pages", "max");
    for (const s of LEGAL_PAGE_SLUGS) {
      revalidatePath(`/${s}`, "page");
      revalidatePath(`/${s}`, "layout");
    }
  } catch (e) {
    // Next.js Route Handlers often have no incremental cache store in dev → revalidateTag/revalidatePath throw.
    // Save must still succeed; storefront reads prisma directly via noStore() in resolveLegalPage.
    console.warn("[api/legal-pages] cache revalidation skipped:", e);
  }
}

/** Public: list merged titles (optional). */
export async function GET() {
  try {
    const rows = await prisma.siteLegalPage.findMany({
      orderBy: { slug: "asc" },
      select: { slug: true, title: true, updatedAt: true },
    });
    return NextResponse.json({ pages: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminFromRequest(req);
  if (auth.error === "ServerError") {
    return NextResponse.json(
      { error: "Cannot verify login (server misconfigured). Check NEXTAUTH_SECRET." },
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

  const parsed = legalPageUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { slug, title, content } = parsed.data;

  let saved: Awaited<ReturnType<typeof prisma.siteLegalPage.upsert>>;
  try {
    saved = await prisma.siteLegalPage.upsert({
      where: { slug },
      create: { slug, title: title.trim(), content: content.trim() },
      update: { title: title.trim(), content: content.trim() },
    });
  } catch (e) {
    console.error("[api/legal-pages] prisma upsert failed:", e);
    const message = e instanceof Error ? e.message : String(e);
    const hint =
      /does not exist|Unknown table|doesn't exist/i.test(message) || /relation.*does not exist/i.test(message)
        ? " Ensure the SiteLegalPage table exists: run `npx prisma db push` (or migrate) against this DATABASE_URL, then regenerate the client (`npx prisma generate`)."
        : "";
    return NextResponse.json(
      {
        error: "Could not save to the database.",
        detail: `${message}${hint}`,
      },
      { status: 500 }
    );
  }

  tryRevalidateLegalPagesCaches();

  return NextResponse.json({
    page: {
      slug: saved.slug,
      title: saved.title,
      content: saved.content,
      updatedAt: saved.updatedAt,
    },
  });
}
