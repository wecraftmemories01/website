# WeCraftMemories 256 — Homepage story, reviews, exhibitions and banner products

## Baseline and installation

Website: version 255 (252 plus 253, 254 and 255 patches). Admin and API: version 253 (252 plus 253 patch). Each 256 ZIP contains changed files only, relative to its project root. Back up the affected files and current website homepage settings before applying. Deploy API first, then website and admin. Use each project's normal build and restart steps (`npm run build` for website and admin). No new environment variables, dependencies, database migration or seeders are required.

## Banner product management

Admin > Website Management > Homepage Management > Hero banner > Banner products. Search by product name or tag, select up to three products, use the up/down controls to set order, and publish. First eligible product is the main image; other eligible products appear in secondary tiles. These links open the actual product detail pages. Selected products are separate from the featured product grid. A desktop upload overrides product photos and is used on mobile too unless a separate mobile upload exists; clear both image fields to show selected products on all devices. A mobile-only custom upload overrides product photos on phones only. If a product is hidden, out of stock, lacks a valid selling price, or has no image, it is skipped; automatic catalogue selection is used when no selected product is eligible. Settings can take up to 60 seconds to refresh. Only Master Admin may publish as before. Existing settings without heroProductIds default to an empty array.

## Story and exhibition sections

The brand story uses a separate text-and-values layout; a configured story image remains optional. The exhibition introduction, dynamic historical sales and completed exhibition count, next event and photo gallery form one feature. Gallery opens real stall photographs in the existing lightbox and can expand to all eight photos. No changes to exhibition or checkout data. Existing section order and enable/disable preferences are retained.

## Reviews

Enable Customer reviews under Homepage Management > Sections & display order and publish if disabled. Reviews use the existing verified public storefront review feed (`GET /v1/storefront/reviews`). The homepage no longer silently returns null on empty or failed responses; it displays loading, no published reviews, or retry messaging, and actual reviews when returned. If no reviews appear after deployment, inspect the network response and check the admin review moderation status and eligible purchase. The public API continues to expose approved reviews of qualifying purchases only. No fake or unverified reviews are inserted. Production database and API results were not accessible for this update.

## Verification

172 website tests, 18 admin tests, 15 targeted API tests passed (Node test runner, TypeScript and PostCSS available via global modules). Responsive HTML/CSS fixture geometry checked in Chromium at 320, 390, 768, 1024 and 1440px, including long banner captions. This is not a full Next.js app or live API integration test. Run production builds and smoke-test publishing, real images, review moderation and live checkout locally before rollout. No production changes have been applied.

## Rollback

Restore the files from the previous installed versions and restart services. If rolling back the API or admin, avoid publishing settings from the older admin until the new API/admin are restored, because older versions may omit the new banner product field. Existing stored fields are otherwise unchanged.
