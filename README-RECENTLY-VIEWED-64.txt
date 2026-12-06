WeCraftMemories Website - Recently viewed image repair
Baseline: Website v62 + v63 storage patch. Website-only replacement files.

Replace the files at their relative paths. Run npm ci if dependencies are not
already installed, then node --test tests/recently-viewed-images.test.cjs
and npm run build. Deploy the website with your existing procedure.

Recently viewed cards now keep gallery image alternatives, normalize old stored
image URLs and recover missing/failed images from the existing public product
by ID endpoint. The browser history key and ordering are preserved. Only cards
without a usable image request product data again; actual missing photos still
show the placeholder. No API, database, environment or S3 changes are needed.

Manual check: open a product with a primary or gallery-only image, visit another
product, then verify the Recently viewed section. With old history, reload a
product page and verify missing/stale images recover where an accessible source
exists. Test local and production separately; this patch does not change the
storage provider or the v63 Next.js image configuration.
