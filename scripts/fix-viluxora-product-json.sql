-- =============================================================================
-- Fix broken / non-array JSON on Product rows (MySQL + Prisma)
-- Symptom: "Unexpected end of JSON input" or CHECK constraint #4025 errors
-- when running separate UPDATEs (MySQL re-checks the whole row each time).
--
-- This script uses ONE UPDATE so every JSON column becomes valid in the same
-- statement (avoids CONSTRAINT ... enabledSizes failed mid-script).
--
-- Run in phpMyAdmin → SQL → database `viluxora`.
-- If the table is named `Product` (capital P), replace `product` below.
--
-- If `npx prisma db push` fails with CONSTRAINT `product.occasionSlugs` (or any
-- product JSON column), run from project root instead:
--   npm run db:repair-product-json
--   npx prisma db push
-- =============================================================================

UPDATE `product`
SET
  `images` = IF(
    `images` IS NOT NULL
    AND JSON_VALID(`images`)
    AND JSON_TYPE(`images`) = 'ARRAY',
    `images`,
    JSON_ARRAY('/logo-viluxora.svg')
  ),
  `colorSlugs` = IF(
    `colorSlugs` IS NOT NULL
    AND JSON_VALID(`colorSlugs`)
    AND JSON_TYPE(`colorSlugs`) = 'ARRAY',
    `colorSlugs`,
    JSON_ARRAY()
  ),
  `occasionSlugs` = IF(
    `occasionSlugs` IS NOT NULL
    AND JSON_VALID(`occasionSlugs`)
    AND JSON_TYPE(`occasionSlugs`) = 'ARRAY',
    `occasionSlugs`,
    JSON_ARRAY()
  ),
  `enabledShapes` = IF(
    `enabledShapes` IS NOT NULL
    AND JSON_VALID(`enabledShapes`)
    AND JSON_TYPE(`enabledShapes`) = 'ARRAY',
    `enabledShapes`,
    JSON_ARRAY()
  ),
  `enabledSizes` = IF(
    `enabledSizes` IS NOT NULL
    AND JSON_VALID(`enabledSizes`)
    AND JSON_TYPE(`enabledSizes`) = 'ARRAY',
    `enabledSizes`,
    JSON_ARRAY()
  ),
  `extraShapes` = IF(
    `extraShapes` IS NOT NULL
    AND JSON_VALID(`extraShapes`)
    AND JSON_TYPE(`extraShapes`) = 'ARRAY',
    `extraShapes`,
    JSON_ARRAY()
  ),
  `extraSizes` = IF(
    `extraSizes` IS NOT NULL
    AND JSON_VALID(`extraSizes`)
    AND JSON_TYPE(`extraSizes`) = 'ARRAY',
    `extraSizes`,
    JSON_ARRAY()
  ),
  `relatedProductIds` = IF(
    `relatedProductIds` IS NOT NULL
    AND JSON_VALID(`relatedProductIds`)
    AND JSON_TYPE(`relatedProductIds`) = 'ARRAY',
    `relatedProductIds`,
    JSON_ARRAY()
  ),
  `featureLabels` = IF(
    `featureLabels` IS NOT NULL
    AND JSON_VALID(`featureLabels`)
    AND JSON_TYPE(`featureLabels`) = 'ARRAY',
    `featureLabels`,
    JSON_ARRAY()
  );

-- =============================================================================
-- Optional: if the UPDATE above still fails with a CHECK error, inspect checks:
--   SHOW CREATE TABLE `product`;
-- Then drop the named CHECK (example — use the exact name from SHOW CREATE):
--   ALTER TABLE `product` DROP CHECK `product_chk_1`;
-- After fixing data, you can re-add checks from Prisma / db push if needed.
-- =============================================================================