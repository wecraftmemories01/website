# WeCraftMemories 257 — Rotating homepage product banner

## Apply the patch

Baseline: version 256, including all earlier website, API and admin patches. Each ZIP contains only modified/new files, relative to its project root. Back up the corresponding files and the saved homepage settings before updating. Deploy API first, then website, then admin. Restart the API and run `npm run build` in website and admin before restarting those services. No new dependencies, environment variables, seeders or database migrations are required.

## Configure banner slides

1. Open Admin → Sales & Marketing → Website Management → Homepage Management (`/portal/seo_management/homepage`).
2. Open Hero banner → Banner products. Clear Desktop image path and Mobile image path to use the product carousel across both devices. Existing uploaded images are not deleted by clearing the fields.
3. Search by name/tag, choose up to eight products, and use the up/down controls to reorder. The first selected product is the initial slide. Existing selections from version 256 are retained.
4. Publish homepage (Master Admin). Allow for the existing settings cache, up to 60 seconds.
5. Open the storefront on desktop and mobile. Confirm the product image, its caption and product link change every five seconds. The hero headline, description, shopping buttons and trust section remain unchanged. Click the image to open the current product. Use arrows/dots to select a slide, or use pause/play. Manual navigation and keyboard focus on other carousel controls stop autoplay until Play is used. Mouse hover and background tabs temporarily pause rotation; reduced-motion preference stops automatic rotation by default and removes the fade animation.

## Fallbacks and limitations

Only public, eligible, in-stock catalogue products with a valid selling price and an image are included. If no selected product is eligible, the carousel uses distinct existing category photographs (up to eight); these link to category listings. With one valid image it remains static with no carousel controls. With none, the existing exhibition photo fallback is displayed. A custom desktop image remains a static override on desktop and on mobile if no separate mobile image exists. A custom mobile image remains a static override on mobile. No custom uploaded-image carousel or banner-only per-product images are introduced. Images change every five seconds by design; the duration is not an admin setting. Featured product selections, reviews, exhibitions, checkout, and other homepage content remain unchanged.

## Verification

All 174 website tests, 19 admin tests, and 9 targeted API homepage tests passed using the Node test runner and available global TypeScript/PostCSS modules. The website checks include mocked timer callbacks, manual navigation, active product links, pause conditions, overrides, fallback selection and source/CSS parsing. They do not replace testing in a real browser. Full Next.js production builds, live API/database integration and visual browser testing were not performed. Confirm both breakpoints and real product images before deploying to production.

## Rollback

If more than three banner products have been saved, reduce the selection to three or fewer and publish before reverting the API/admin to version 256, since the old validator rejects larger selections. Restore all affected files from the previous installed versions and rebuild/restart services. Existing custom banner uploads and homepage settings are otherwise preserved.
