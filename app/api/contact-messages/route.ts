import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactMessageCreateSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { getClientKey, rateLimit } from "@/lib/rate-limit";
import { jsonInternalError } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const POST_LIMIT = 10;
const POST_WINDOW_MS = 3_600_000; // per IP per hour

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactMessageCreateSchema.safeParse(body);
  if (!parsed.success) {
    const first =
      parsed.error.flatten().fieldErrors.name?.[0] ||
      parsed.error.flatten().fieldErrors.email?.[0] ||
      parsed.error.flatten().fieldErrors.message?.[0] ||
      "Please check your details and try again.";
    return NextResponse.json({ error: first }, { status: 400 });
  }

  const keyIp = `contact-msg:${getClientKey(req)}`;
  const limited = rateLimit(keyIp, POST_LIMIT, POST_WINDOW_MS);
  if (!limited.ok) {
    return NextResponse.json(
      {
        error: "Too many messages from this address. Please try again later.",
        retryAfter: limited.retryAfter,
      },
      { status: 429 }
    );
  }

  try {
    const row = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        website: parsed.data.website ?? "",
        message: parsed.data.message,
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch (e) {
    return jsonInternalError("contact-messages POST", e);
  }
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  try {
    const rows = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      select: {
        id: true,
        name: true,
        email: true,
        website: true,
        message: true,
        createdAt: true,
      },
    });
    return NextResponse.json({
      messages: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    return jsonInternalError("contact-messages GET", e);
  }
}
