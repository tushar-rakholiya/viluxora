import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Distinct nail designs + price bounds for shop filters */
export async function GET() {
  try {
    const designs = await prisma.product.findMany({
      where: { nailDesign: { not: "" } },
      select: { nailDesign: true },
      distinct: ["nailDesign"],
    });
    const nailDesigns = designs
      .map((d) => d.nailDesign.trim())
      .filter(Boolean)
      .sort();

    const agg = await prisma.product.aggregate({
      _min: { price: true },
      _max: { price: true },
    });

    return NextResponse.json({
      nailDesigns,
      priceMin: agg._min.price ?? 0,
      priceMax: agg._max.price ?? 50000,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { nailDesigns: [], priceMin: 0, priceMax: 0 },
      { status: 200 }
    );
  }
}
