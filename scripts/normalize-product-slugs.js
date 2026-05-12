/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");

function slugify(text) {
  return String(text ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  const prisma = new PrismaClient();
  const products = await prisma.product.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { createdAt: "asc" },
  });

  const used = new Set();
  let updated = 0;

  for (const p of products) {
    const base = slugify(p.slug || p.name || "product");
    let next = base || `product-${p.id.slice(0, 6)}`;
    let n = 1;
    while (used.has(next)) {
      next = `${base}-${n++}`;
    }
    used.add(next);
    if (p.slug !== next) {
      await prisma.product.update({ where: { id: p.id }, data: { slug: next } });
      updated++;
      console.log(`Updated ${p.id}: "${p.slug}" -> "${next}"`);
    }
  }

  console.log(`Done. Updated ${updated} product slug(s).`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

