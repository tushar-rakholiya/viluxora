import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { productReviewSchema } from "@/lib/validators";
import { requireAuth } from "@/lib/auth-helpers";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const reviews = await prisma.review.findMany({
      where: { productId: id, approved: true },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    });
    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
        authorName:
          r.anonymous
            ? "Anonymous"
            : r.displayName?.trim() || r.user?.name?.trim() || "Customer",
        image: r.image ?? null,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not load reviews." }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: Params) {
  const { session, error: authError } = await requireAuth();
  if (authError) {
    return NextResponse.json({ error: "Sign in to write a review." }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = productReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const review = await prisma.review.create({
      data: {
        productId: id,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        email: parsed.data.email,
        displayName: parsed.data.displayName ?? "",
        anonymous: !!parsed.data.anonymous,
        image: parsed.data.image,
        featureRequested: !!parsed.data.featureRequested,
        userId: session!.user.id,
      },
      include: { user: { select: { name: true } } },
    });

    return NextResponse.json({
      review: {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt.toISOString(),
        authorName:
          review.anonymous
            ? "Anonymous"
            : review.displayName?.trim() || review.user?.name?.trim() || "Customer",
        image: review.image ?? null,
      },
      message: "Thanks! Your review was submitted and will appear after approval.",
    });
  } catch (e: unknown) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        return NextResponse.json(
          { error: "A review for this product already exists for this email." },
          { status: 409 }
        );
      }
      if (e.code === "P2000") {
        return NextResponse.json(
          { error: "Photo is too large. Try a smaller image or submit without a photo." },
          { status: 400 }
        );
      }
    }
    console.error(e);
    return NextResponse.json(
      { error: "Could not save your review. If you added a photo, try a smaller JPG/PNG or skip the photo." },
      { status: 500 }
    );
  }
}
