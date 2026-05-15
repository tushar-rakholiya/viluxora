import { NextResponse } from "next/server";
import { requireAdminRoute } from "@/lib/admin-route-auth";
import { jsonFromPrismaDeleteError } from "@/lib/prisma-mutation-error";

/** Standard admin DELETE: JWT auth + clear Prisma errors (not generic "Not found"). */
export async function handleAdminDelete(
  req: Request,
  id: string,
  run: () => Promise<unknown>,
  entityLabel: string
) {
  const auth = await requireAdminRoute(req);
  if (!auth.ok) return auth.response;

  try {
    await run();
    return NextResponse.json({ ok: true });
  } catch (e) {
    const { status, error } = jsonFromPrismaDeleteError(e, entityLabel);
    console.error(`[admin DELETE ${entityLabel}]`, id, e);
    return NextResponse.json({ error }, { status });
  }
}
