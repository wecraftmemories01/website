# WeCraftMemories – Homepage makeover (253)

Baseline: supplied version 252 of the website, API and admin. Each ZIP contains only replacement/new files, at the original project-relative paths. Keep your existing `.env`, dependencies, uploads and database.

## Apply in this order

1. Back up the three current projects and MongoDB. Stop/restart services using your existing deployment workflow; do not delete the existing project folders.
2. Extract `wecraft-api-253-homepage-patch.zip` into the API project root, replacing files when prompted. Restart the API. The first publish creates the singleton `website_homepage_settings` collection/document; no migration or seeder is needed. The existing SEO permissions and Master Admin role are reused. Do not run unrelated seeders.
3. Verify `GET /v1/seo/homepage`, `GET /v1/product/home/categories`, `GET /v1/product/sell?homeView=newest&page=1&limit=12` and `GET /v1/product/sell?homeView=budget&page=1&limit=12` on your API. Responses should contain `ack: success`; the budget mode returns only positive latest SELL prices up to ₹499 and in-stock products. No new environment variables or packages are required.
4. Extract `wecraft-website-253-homepage-patch.zip` into the website project root. Run `npm run build` with your usual website environment and restart the website using your existing process manager. The new design is enabled automatically; saved data is not required. Existing SEO metadata, header, footer, navigation, account, product detail, cart, favourites and checkout logic remain unchanged.
5. Extract `wecraft-admin-253-homepage-patch.zip` into the admin project root. Run `npm run build` with your usual admin environment and restart the admin. The new screen is under **Sales & Marketing → Website Management → Homepage Management**. A Master Admin can publish; staff with SEO view permission can read the settings.

## Manage the new homepage

- **Hero banner:** change the headline, kicker, description and button text. Upload distinct desktop/mobile JPG, PNG or WebP photos (5 MB limit each). Blank uses the automatic catalogue-photo layout. The original artwork is a fallback when no category photos are available. Upload a genuine lifestyle photo for the intended editorial look. Prefer an image without embedded text; approximately 1600×1200 for desktop and 1200×900 for mobile, with the important product centered.
- **Sections:** check/uncheck sections and use the up/down controls to rearrange them. The hero and trust strip remain fixed at the top. Empty collections, hampers, journals and reviews are hidden. The promotion is a fixed optional slot below the hero. Header/footer remain unchanged.
- **Categories:** choose priority categories and optionally upload their photos. Other categories with publicly visible, available, in-stock catalogue products fill the remaining slots (up to 12 tiles; Shop all links to the full catalogue). Automatic photos come from actual products; no invented category names or images.
- **Product discovery:** search for products to prioritize, or paste product IDs. Reorder IDs in the text field. The existing Top Product flags fill remaining featured spaces; the label is Handpicked favourites, not a claim of measured popularity. New arrivals use creation date, and the Under ₹499 tab uses the current valid SELL price (inclusive ₹499). Products with invalid prices or unavailable stock are excluded. Each tab shows up to eight cards.
- **Occasions:** choose card titles, photo and a published collection slug (optional). If an appropriate collection is not public, the product name/tag search is used. Create collections in the existing Website Collections module.
- **Seasonal promotion:** enter a title, published collection slug, optional description and photo, and optional start/end dates. The date range is inclusive, based on Asia/Kolkata. If no published collection matches, the promotion is hidden.
- **Editorial and gifting:** update hamper and story headlines/descriptions, photos and assistance text. The website uses real hampers, published reviews, journal content and exhibition records. The existing 2,500 historical exhibition units + recorded sales logic is unchanged. The next upcoming/ongoing public stall is shown if available. The existing WhatsApp contact setting is used with a prefilled message, or a contact-page fallback; no paid WhatsApp API is required.
- **Preview:** switch between desktop and mobile draft layouts. This is a schematic preview, not an exact live render. The Open website link shows published content. Review changes and click **Publish homepage**. The settings fetch has a 60-second revalidation period; refresh to check published content. Concurrent revisions return a conflict instead of overwriting another admin's changes.
- **Restore defaults:** resets the draft; click Publish homepage to apply. Uploaded photos are saved as public media under `uploads/banners/homepage/` using your existing local/S3 storage configuration. They are not attached to the live homepage until published. Unused uploads are retained (not automatically deleted), so review orphan files using your existing storage tooling before cleanup. Existing uploads are never deleted by this module. The storage inventory includes homepage image references.

## Verify after deployment

- Homepage at desktop, tablet and narrow mobile widths; header and body align, no horizontal page scroll, category tiles swipe, two product columns on mobile, CTAs work.
- Check latest, featured and budget tabs using your actual catalogue; change or remove a selling price and verify invalid products do not appear. Check guest and registered add-to-cart, favourites, hamper quick-add, checkout.
- Verify category links, curated collection links, occasion search and ₹199/499/999/1,499 filters.
- Check empty-state behavior with unpublished/empty reviews, journal or hamper sections. Confirm future stalls are not marked ongoing.
- As Master Admin, edit hero text, upload both images, reorder/hide a section, save and verify on the website. Check promotion boundary dates, invalid upload rejection and concurrent save conflict. Verify read-only users cannot publish.
- Verify image display under both your configured storage driver and production media origin.

## Validation performed in the supplied code environment

- All website Node regression tests, including the new homepage tests.
- All admin Node regression tests, including the new homepage tests.
- Targeted API homepage, catalogue pagination, performance-monitoring and role/permission tests.
- JavaScript syntax checks and TypeScript/TSX parsing on changed source files.

The ZIPs exclude dependency folders, environment configuration and live database data. Full Next.js production builds, visual browser testing and live MongoDB/storage integration were not possible in this environment; run the checks above before production deployment. The header/mobile navigation is retained rather than adding a second fixed navigation bar. Existing cards reuse primary product images; secondary-image hover was not added because the current public listing response does not provide secondary images. The admin preview is illustrative, not a complete replica of the storefront.

## Rollback

Restore the files from your backed-up version 252, rebuild the website/admin and restart the API. Added files may remain unused or be removed when restoring. The new settings document and uploaded banner media are isolated from existing product, customer and order data; no database rollback is required to restore the previous homepage. Do not delete media without checking references.
