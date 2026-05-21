# Vi.Luxora — Google Search brand logo (favicon)

Google shows your **site icon** (small logo next to `viluxora.in`) from your **favicon**, not from the large thumbnail image on the right.

## Files that power the logo

| File | Purpose |
|------|---------|
| `scripts/generate-favicon-png.mjs` | Builds pink PNGs on every `npm run build` |
| `public/favicon.ico` | **Google uses this** — 48×48 pink icon |
| `public/favicon-48.png` | Same (48×48) |
| `app/icon.tsx` | Dynamic `/icon` (same pink design) |
| `public/vi-luxora-logo.png` | Wide lockup (header + Google Organization schema only) |
| `lib/brand-seo.ts` | Paths in `app/layout.tsx` and `app/manifest.ts` |

**Tab / Google site icon = pink.** Header logo and search preview image stay the full wordmark.

## When you change the pink tab icon later

1. Edit **`app/icon.tsx`** and **`scripts/generate-favicon-png.mjs`** (keep them in sync).
2. Run `npm run build` locally (regenerates `public/favicon*.png` and `favicon.ico`).
3. **Deploy** to Vercel (push to `main`).

To change only the **header / wide logo**, replace `public/vi-luxora-logo.png` (favicon stays pink unless you edit `app/icon.tsx` too).

4. **Check live URLs** (must return 200, not 500):

   - https://viluxora.in/favicon-48.png  
   - https://viluxora.in/icon  
   - https://viluxora.in/manifest.webmanifest  

5. **Ask Google to recrawl** (optional, speeds up update):

   - [Google Search Console](https://search.google.com/search-console) → your property → **URL inspection** → enter `https://viluxora.in/` → **Request indexing**.

6. **Wait** — Google often updates the search icon within **a few days to 2 weeks** after crawl. You cannot force instant change in search results.

## Tips for a clear Google icon

- Use a **square** image (512×512) with the logo **centered** and padding around it.
- Avoid very thin text; at 16×16 pixels only simple shapes read well.
- Keep the same URL paths (`/favicon-48.png`) so Google does not treat it as a new site.

## Optional: square-only favicon

If the wide lockup looks too small in Google, create `public/favicon-square.png` (512×512, logo centered), then point `SITE_FAVICON_*` in `lib/brand-seo.ts` to that file and redeploy.
