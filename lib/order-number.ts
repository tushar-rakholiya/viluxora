import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "@/lib/prisma";

export const ORDER_NUMBER_START = 100001;

type Db = PrismaClient | Prisma.TransactionClient;

function isUniqueConstraintError(e: unknown): boolean {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code?: string }).code === "P2002"
  );
}

/** Next sequential digits-only order number (max existing + 1). */
export async function allocateOrderNumber(db: Db = defaultPrisma): Promise<string> {
  const latest = await db.order.findFirst({
    where: { orderNumber: { not: null } },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });

  let next = ORDER_NUMBER_START;
  if (latest?.orderNumber && /^\d+$/.test(latest.orderNumber)) {
    next = Math.max(next, parseInt(latest.orderNumber, 10) + 1);
  }
  return String(next);
}

/** Assign order numbers to legacy orders (oldest first). Safe to call on admin load. */
export async function backfillMissingOrderNumbers(db: Db = defaultPrisma): Promise<number> {
  const missing = await db.order.findMany({
    where: { orderNumber: null },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (missing.length === 0) return 0;

  let assigned = 0;
  for (const row of missing) {
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        const orderNumber = await allocateOrderNumber(db);
        await db.order.update({
          where: { id: row.id },
          data: { orderNumber },
        });
        assigned++;
        break;
      } catch (e) {
        if (!isUniqueConstraintError(e) || attempt === 5) throw e;
      }
    }
  }
  return assigned;
}

/** Resolve by numeric order number or internal cuid. */
export async function findOrderByIdOrNumber<I extends Prisma.OrderInclude>(
  value: string,
  db: Db,
  include: I,
): Promise<Prisma.OrderGetPayload<{ include: I }> | null> {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const byNumber = await db.order.findUnique({
      where: { orderNumber: trimmed },
      include,
    });
    if (byNumber) return byNumber;
  }

  return db.order.findUnique({
    where: { id: trimmed },
    include,
  });
}

/** Prefer numeric order number for customer-facing copy. */
export function displayOrderId(order: { id: string; orderNumber?: string | null }): string {
  return order.orderNumber?.trim() || order.id;
}
