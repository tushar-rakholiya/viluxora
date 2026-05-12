import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { jsonServiceUnavailable } from "@/lib/api-errors";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { name, password } = parsed.data;
  const email = parsed.data.email.trim().toLowerCase();
  const phone = parsed.data.phone.replace(/\D/g, "").slice(0, 15);
  if (phone.length < 10) {
    return NextResponse.json({ error: "Enter a valid mobile number (at least 10 digits)." }, { status: 400 });
  }

  try {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 12);
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const role = adminEmail && email === adminEmail ? "admin" : "user";

    await prisma.user.create({
      data: {
        name: name.trim(),
        email,
        phone,
        password: hash,
        role,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }
    return jsonServiceUnavailable("register", e);
  }
}
