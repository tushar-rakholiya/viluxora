import { PrismaClient } from "@prisma/client";
import { ensureDatabaseUrlFromEnvFiles } from "@/lib/load-database-url";

ensureDatabaseUrlFromEnvFiles();

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const dbUrl = process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(dbUrl
      ? {
          datasources: {
            db: { url: dbUrl },
          },
        }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
