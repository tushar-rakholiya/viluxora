import { Prisma } from "@prisma/client";

export function jsonFromPrismaDeleteError(
  e: unknown,
  entityLabel = "Record"
): { status: number; error: string } {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2025") {
      return {
        status: 404,
        error: `${entityLabel} not found. Refresh the page and try again.`,
      };
    }
    if (e.code === "P2003") {
      return {
        status: 409,
        error: `Cannot delete this ${entityLabel.toLowerCase()}: it is still linked to other records.`,
      };
    }
  }
  if (e instanceof Error) {
    const msg = e.message.slice(0, 220);
    return { status: 500, error: `Delete failed: ${msg}` };
  }
  return { status: 500, error: "Delete failed." };
}
