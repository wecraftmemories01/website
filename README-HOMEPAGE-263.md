# Homepage 263 — Photo-first product showcase

Apply to the website on version 262 (also replaces the same hero source and CSS from 261). Extract the ZIP into the website project root. No admin/API, environment, dependency, migration or saved-settings changes are required. Run `npm run build` for production and restart the website. The existing storefront-rendered admin preview uses the same hero and accepts the same carousel control classes.

## What changed
- Replaces the landscape crop introduced in 262 with a near-square (1:1.04) main product photo frame. Main catalogue photos use `object-fit: contain` and are never stretched, zoomed or cropped. No decorative blurred duplicate image.
- Desktop: photo and a dedicated product information/navigation column; narrower screens place information and thumbnails under the photograph. Thumbnails are horizontally scrollable and all configured slides can be selected. Previous/next/play/pause controls do not overlap the photo. Single-slide mode omits navigation. The fixed hero copy and existing five-second rotation remain.
- Maintains curated product ordering, automatic category fallback, links, hover/visibility/reduced-motion handling and custom desktop/mobile banner overrides. Custom promotional artwork still uses its previous cover fit, separate from catalogue photographs.
- Very tall or wide photographs will still have some neutral space to avoid losing any detail. Catalogue photos near square or 4:5 are recommended for this showcase.

## Validation
180 Node regression tests passed (including revised hero assertions); 40 Chromium layout fixture checks across 320, 390, 768, 1024, 1440px with normal, eight, single, long title, tall/wide image, custom and fallback scenarios. Preview screenshots use component markup/CSS with product images cropped from supplied screenshots, simplified header/trust strip and illustrative second slide. This is not a running Next.js application. Production build, live image optimizer/API, live iframe and actual rotation in browser remain unverified.

## Rollback
Restore the preceding HeroClient.tsx, homepage.css and homepage-conversion-255.test.cjs.
