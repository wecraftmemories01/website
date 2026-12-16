# WeCraftMemories — Homepage 255: shopping and confidence redesign

## Apply

Baseline: website 252 + homepage 253 + modern homepage 254 patches, with the existing version 253 API and admin changes installed. Back up your current website and extract this archive into the website project root, replacing the matching files. No API/admin changes, new dependencies, database changes, environment variables or seeders are required.

```sh
node --test tests/*.test.cjs
npm run build
```

Restart the website using your normal deployment process. Roll back by restoring the replaced files from your backup. This archive is incremental and contains only changed/new files, not a complete project.

## Design and behavior

- Shoppable editorial hero with two live category photographs beside a primary image on larger screens; direct in-stock category links. Desktop and mobile configured banners still take precedence. When there is no catalogue photo, an existing actual exhibition photograph replaces the old illustrated collage. The existing image component handles failed images.
- Early confidence row: real exhibition photo and the existing 2,500 historical units + recorded stall sales calculation, recent verified review average/count when available, links to shipping, returns, contact and order tracking, and the existing Razorpay checkout information. The public review feed contains up to 30 recent approved and purchase-verified reviews; do not treat its count as the lifetime review count. If the review section is disabled or no published reviews are returned, the rating is hidden. The exhibition figure counts units, not customers.
- Product cards remain the existing transaction-safe ProductCardClient; shopping tabs and category links lead to available products. No cart, checkout, favourites or price/stock validation changes.
- Occasion gift guide: configured collection links and images remain authoritative. If no collection is mapped, use the existing product search with the occasion term and stock filter. Search matches product names/tags, so configure and populate relevant collections for best results. The gift guide photo is actual configured collection/catalogue media. No blank icon-only occasion cards.
- Collections: photo-led editorial composition and compact text links for image-free collections, preserving mapped collection URLs and theme filter fallback.
- Personal gifting help: WhatsApp prefilled message, configured support email/phone, shipping and return links. Actual configured packaging photo or existing exhibition photograph; if WhatsApp is not configured, contact page is the fallback. No automatic WhatsApp sending.
- Review grid shows three reviews initially, with an explicit more-reviews control. The compact confidence summary and full homepage review section share a short-lived request cache. Product-detail reviews retain their existing independent request.
- Existing homepage management section visibility, display order, promotions and custom copy/media are retained. When default (unchanged version 253) hero and assistance copy is detected, improved storefront copy is shown. Custom copy is not overwritten. If old banner artwork was explicitly uploaded in Homepage Management, it continues to appear until changed or cleared; clear it to use the new catalogue-based layout.

## After deployment

1. Open the homepage on desktop and mobile. Check that actual catalogue photos, prices and stock display correctly.
2. Under Admin > Sales & Marketing > Website Management > Homepage Management, check desktop/mobile hero images. Choose a high-resolution, uncluttered image of actual crochet products or clear the existing custom image to use catalogue photography. Check occasion mappings and collection photos. Keep reviews enabled to show the early verified review summary and review section when data exists.
3. Verify public storefront info: exhibition totals, contact settings and real packaging image (if configured). Verify recent approved customer reviews are shown; no reviews should mean no rating claim.
4. Open hero, category, occasion, budget and collection links. Check guest cart and logged-in cart, favourites, order tracking, shipping/returns and WhatsApp link (the user must send the message).
5. Check live build and performance. Compare mobile and desktop add-to-cart, checkout-start, purchase and WhatsApp enquiry counts using the existing consent-aware analytics. A visual change alone does not establish an increase in conversion.

## Validation performed in the implementation environment

- 169/169 Node regression and component contract tests passed (162 previous tests, 7 additional tests). Earlier assertions for the deliberately removed legacy hero/support layout were updated to test the replacement, not disabled.
- Chromium rendering at 320, 390, 768, 1024 and 1440 CSS pixels: no page horizontal overflow, checked key redesigned regions for internal overflow, and fixture images loaded. The previews render the changed component markup and CSS with mocked framework/hooks, a representative header, crops of supplied product artwork and clearly labelled sample catalogue/prices; they are not a live Next.js production render. Real customer counts/review data are not connected in preview.
- Full Next.js build/typecheck, live database/API integration, real browser hydration and end-to-end purchase flows could not be executed here because installed project dependencies and live services were unavailable. Run the commands and smoke checks above on your actual project before production deployment.
