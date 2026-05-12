import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) {
    return NextResponse.json({ count: 0 });
  }

  const count = await prisma.wishlist.count({
    where: { userId: session!.user.id },
  });

  return NextResponse.json({ count });
}
