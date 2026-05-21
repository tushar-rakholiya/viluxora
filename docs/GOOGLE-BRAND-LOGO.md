# Vi.Luxora — Google Search brand logo (favicon)

Google shows your **site icon** (small logo next to `viluxora.in`) from your **favicon**, not from the large thumbnail image on the right.

## Files that power the logo

| File | Purpose |
|------|---------|
| `public/vi-luxora-logo.png` | Main brand lockup (header + Organization schema) |
| `public/favicon-48.png` | Google minimum size (48×48) |
| `public/favicon-192.png` | PWA / Android |
| `public/favicon-512.png` | High-res icon |
| `public/apple-touch-icon.png` | iOS home screen |
| `app/icon.tsx` | Auto-generates `/icon` (512×512 square with logo centered) |
| `lib/brand-seo.ts` | Paths used in `app/layout.tsx` and `app/manifest.ts` |

## When you change the logo later

1. **Replace the image**  
   Export a new PNG and overwrite `public/vi-luxora-logo.png` (transparent or white background; keep text readable at small size).

2. **Refresh favicon copies** (PowerShell from project root):

   ```powershell
   cd T:\website\viluxora\public
   Copy-Item vi-luxora-logo.png favicon-48.png -Force
   Copy-Item vi-luxora-logo.png favicon-192.png -Force
   Copy-Item vi-luxora-logo.png favicon-512.png -Force
   Copy-Item vi-luxora-logo.png apple-touch-icon.png -Force
   Copy-Item vi-luxora-logo.png ..\app\apple-icon.png -Force
   ```

3. **Deploy** to Vercel (push to `main`).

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
