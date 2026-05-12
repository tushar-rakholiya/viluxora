import { Prisma } from "@prisma/client";

/** Escaped table name for raw SQL matching Prisma model `Product` on MySQL. */
export const prismaProductTable = Prisma.raw("`Product`");
