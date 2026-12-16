# WeCraftMemories 260 — Homepage preview popup

Baseline: version 259, with earlier homepage updates applied. Replace only the files in each patch; retain all other files and data. There is no Express API patch, database migration, dependency or seeder.

## What changed

- The permanently visible, outdated Draft preview sidebar has been removed. The editor uses the available content width.
- Click **Show preview** in the Homepage Management toolbar to open a large, scrollable modal. Desktop uses at least a 1200px iframe viewport; Mobile uses 390px (or the available width on a smaller device). Close, Escape, or Reload preview are supported.
- The popup renders the real website at `/homepage-preview`, using the same homepage CSS, hero, carousel, trust strip, section components, public catalogue loader and normal header/footer as `/`. The draft snapshot includes the currently edited headline, description, custom photos, ordered banner IDs, featured product IDs, categories, occasions, promotion and enabled section order. It applies the same legacy-default wording and stock/image fallbacks as the storefront.
- The preview does not publish anything. Only public catalogue data is fetched, and draft settings are sent in a verified parent/iframe message and same-origin POST, not in the URL. No admin login token is sent to the website. The route is noindex, nofollow and its data response is no-store.
- The preview is read-only for shopping: links, checkout, cart and wishlist actions are blocked; carousel and product/category browsing controls remain available. The header/footer are inert, customer-session and analytics initializers are skipped, and guest header/cart indicators are used rather than the viewer's customer account state. Gallery thumbnails are visual only. Customer reviews and trust figures use the existing public feed.
- The public homepage itself continues to use its saved settings. Its data-loading functions were extracted without changing the catalogue query behavior. The existing publishing flow remains unchanged.

## Deploy

1. Extract the website patch at the root of the version 259 website. Build (`npm run build`) and restart the website, or restart the development server.
2. Extract the admin patch at the root of the version 259 admin. Build (`npm run build`) and restart the admin, or restart the development server.
3. Verify `NEXT_PUBLIC_WEBSITE_URL` in the admin environment points to the correct website origin (existing setting). If absent, the admin also accepts `NEXT_PUBLIC_SITE_URL`; development defaults to `http://localhost:3002`, production to `https://wecraftmemories.com`. If your existing value points to production during local testing, set `NEXT_PUBLIC_WEBSITE_URL=http://localhost:3002` and restart/rebuild the admin. No new variable is required. Website public API variables remain unchanged.
4. If a reverse proxy applies `X-Frame-Options: DENY/SAMEORIGIN` or a restrictive Content-Security-Policy `frame-ancestors`, allow the exact trusted admin origin to frame `/homepage-preview` only. Do not disable framing protections site-wide. The admin's existing CSP, if any, must also permit the website origin as a frame source. A different website origin or redirect will fail the origin check; use the final canonical website address.

## Verify

- Open Homepage Management. Confirm the old right-side panel is gone.
- Edit the title and select/reorder banner products, without publishing. Click Show preview. Compare title, product photographs, carousel order and mobile override with the intended storefront. Change desktop/mobile in the dialog, scroll through the page and close it. Confirm the draft remains in the form and that the public homepage still shows the previously published configuration.
- Change section order, hide reviews or enable a promotion, then reopen the preview. Confirm the current draft is reflected. Publish only when satisfied.
- If the preview cannot load, confirm the website update was applied first, the site URL is correct, and the browser permits the preview frame. Use Reload preview to retry.

## Tests and limits

The reconstructed version 259 plus this patch passes 23 admin and 179 website Node regression/targeted tests. Tests cover draft validation, shared loader selection and order, read-only data route, modal and cross-origin message checks, and source syntax. Full Next.js builds and live end-to-end browser testing against your API/database are not verified here. Preview uses live public catalogue availability and the website's existing fallbacks, so photos and sections may differ when catalogue data changes or a request fails. The header is displayed in a guest, read-only state, not a signed-in customer's personalized state. Legacy default headline values in the editor still use the live website's existing default-copy mapping in the preview; no settings migration is needed.
