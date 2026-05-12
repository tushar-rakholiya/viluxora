import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Minimal .env parser (KEY=value, ignores comments). */
function parseEnvFile(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) return {};
  const out: Record<string, string> = {};
  let text: string;
  try {
    text = readFileSync(filePath, "utf8");
  } catch {
    return {};
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

/**
 * Next.js usually loads .env / .env.local, but some dev setups only populate `DATABASE_URL`
 * for the Prisma CLI. Mirror CLI behaviour so PrismaClient sees the same URL at runtime.
 */
export function ensureDatabaseUrlFromEnvFiles(): void {
  if (process.env.DATABASE_URL?.trim()) return;
  const root = process.cwd();
  // Same merge order as Next.js: .env then .env.local overrides
  const fromEnv = parseEnvFile(join(root, ".env"));
  const fromLocal = parseEnvFile(join(root, ".env.local"));
  const merged = { ...fromEnv, ...fromLocal };
  const url = merged.DATABASE_URL?.trim();
  if (url) {
    process.env.DATABASE_URL = url;
  }
}
