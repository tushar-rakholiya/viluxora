/**
 * Fail fast on Vercel when DATABASE_URL is missing or not a direct MySQL URL.
 * Prisma's MySQL datasource only accepts mysql:// (not https://, not empty).
 */
const url = (process.env.DATABASE_URL || "").trim();

if (process.env.VERCEL !== "1") {
  process.exit(0);
}

if (!url) {
  console.error(
    "\n[Vercel build] DATABASE_URL is empty. Add it under Project → Settings → Environment Variables.\n" +
      "Use Railway → MySQL → Variables → MYSQL_PUBLIC_URL (must look like mysql://user:pass@host:port/db).\n",
  );
  process.exit(1);
}

if (!url.startsWith("mysql://")) {
  console.error(
    "\n[Vercel build] DATABASE_URL must start with mysql://\n" +
      `First 24 chars (redacted): ${url.slice(0, 24)}…\n` +
      "Fix: Vercel → Environment Variables → DATABASE_URL → paste MYSQL_PUBLIC_URL from Railway (full mysql:// string).\n" +
      "Do not use an https:// dashboard link.\n",
  );
  process.exit(1);
}

process.exit(0);
