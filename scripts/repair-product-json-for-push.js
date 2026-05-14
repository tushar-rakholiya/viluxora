/**
 * Run before `npx prisma db push` when the DB reports:
 *   Error: CONSTRAINT `product.occasionSlugs` failed ...
 *
 * 1) Tries to drop each CHECK on `product` (MariaDB: DROP CONSTRAINT; MySQL 8.0.19+: DROP CHECK).
 * 2) Normalizes JSON array columns in one UPDATE (valid JSON arrays only).
 *
 * On MariaDB the DROP step often fails harmlessly; the UPDATE is what fixes `db push`.
 *
 * Usage: node scripts/repair-product-json-for-push.js
 * Then:  npx prisma db push
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const REPAIR_SQL = `
UPDATE \`product\`
SET
  \`images\` = IF(
    \`images\` IS NOT NULL
    AND JSON_VALID(\`images\`)
    AND JSON_TYPE(\`images\`) = 'ARRAY',
    \`images\`,
    JSON_ARRAY('/logo-viluxora.svg')
  ),
  \`colorSlugs\` = IF(
    \`colorSlugs\` IS NOT NULL
    AND JSON_VALID(\`colorSlugs\`)
    AND JSON_TYPE(\`colorSlugs\`) = 'ARRAY',
    \`colorSlugs\`,
    JSON_ARRAY()
  ),
  \`occasionSlugs\` = IF(
    \`occasionSlugs\` IS NOT NULL
    AND JSON_VALID(\`occasionSlugs\`)
    AND JSON_TYPE(\`occasionSlugs\`) = 'ARRAY',
    \`occasionSlugs\`,
    JSON_ARRAY()
  ),
  \`enabledShapes\` = IF(
    \`enabledShapes\` IS NOT NULL
    AND JSON_VALID(\`enabledShapes\`)
    AND JSON_TYPE(\`enabledShapes\`) = 'ARRAY',
    \`enabledShapes\`,
    JSON_ARRAY()
  ),
  \`enabledSizes\` = IF(
    \`enabledSizes\` IS NOT NULL
    AND JSON_VALID(\`enabledSizes\`)
    AND JSON_TYPE(\`enabledSizes\`) = 'ARRAY',
    \`enabledSizes\`,
    JSON_ARRAY()
  ),
  \`extraShapes\` = IF(
    \`extraShapes\` IS NOT NULL
    AND JSON_VALID(\`extraShapes\`)
    AND JSON_TYPE(\`extraShapes\`) = 'ARRAY',
    \`extraShapes\`,
    JSON_ARRAY()
  ),
  \`extraSizes\` = IF(
    \`extraSizes\` IS NOT NULL
    AND JSON_VALID(\`extraSizes\`)
    AND JSON_TYPE(\`extraSizes\`) = 'ARRAY',
    \`extraSizes\`,
    JSON_ARRAY()
  ),
  \`relatedProductIds\` = IF(
    \`relatedProductIds\` IS NOT NULL
    AND JSON_VALID(\`relatedProductIds\`)
    AND JSON_TYPE(\`relatedProductIds\`) = 'ARRAY',
    \`relatedProductIds\`,
    JSON_ARRAY()
  ),
  \`featureLabels\` = IF(
    \`featureLabels\` IS NOT NULL
    AND JSON_VALID(\`featureLabels\`)
    AND JSON_TYPE(\`featureLabels\`) = 'ARRAY',
    \`featureLabels\`,
    JSON_ARRAY()
  )
`;

/**
 * MariaDB uses `ALTER TABLE … DROP CONSTRAINT name`.
 * MySQL 8.0.19+ uses `ALTER TABLE … DROP CHECK name`.
 */
async function dropProductChecks() {
  try {
    const rows = await prisma.$queryRaw`
      SELECT CONSTRAINT_NAME
      FROM information_schema.TABLE_CONSTRAINTS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'product'
        AND CONSTRAINT_TYPE = 'CHECK'
    `;
    if (!Array.isArray(rows) || rows.length === 0) {
      console.log("No CHECK constraints listed for `product`. Skipping drop step.");
      return;
    }
    const failed = [];
    for (const row of rows) {
      const raw = row.CONSTRAINT_NAME;
      if (typeof raw !== "string" || !raw.length) continue;
      const safe = raw.replace(/`/g, "");
      const attempts = [
        `ALTER TABLE \`product\` DROP CONSTRAINT \`${safe}\``,
        `ALTER TABLE \`product\` DROP CHECK \`${safe}\``,
      ];
      let dropped = false;
      for (const sql of attempts) {
        try {
          await prisma.$executeRawUnsafe(sql);
          dropped = true;
          break;
        } catch {
          /* try next syntax */
        }
      }
      if (dropped) {
        console.log(`Dropped constraint: ${safe}`);
      } else {
        failed.push(safe);
      }
    }
    if (failed.length) {
      console.log(
        `Note: ${failed.length} check(s) not dropped (${failed.join(", ")}). ` +
          "Common on MariaDB — the JSON UPDATE below usually fixes `db push` anyway."
      );
    }
  } catch (e) {
    console.warn("Could not list/drop CHECK constraints:", e instanceof Error ? e.message : e);
  }
}

async function main() {
  await dropProductChecks();
  try {
    const n = await prisma.$executeRawUnsafe(REPAIR_SQL);
    console.log(`JSON repair UPDATE finished (affected rows where supported: ${n}).`);
  } catch (e) {
    const meta =
      e && typeof e === "object" && "meta" in e && (e).meta && typeof (e).meta === "object"
        ? ((e).meta)
        : null;
    const sqlCode = meta && "code" in meta ? String(meta.code) : "";
    const msg = e instanceof Error ? e.message : String(e);
    if (sqlCode === "1146" || msg.includes("doesn't exist")) {
      console.log(
        "Table `product` is missing — this is normal on an empty Railway DB. Run:\n  npx prisma db push\nThen run this script again only if `db push` still reports JSON/CHECK errors."
      );
      process.exitCode = 0;
      return;
    }
    throw e;
  }
  console.log("Next: npx prisma db push");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
