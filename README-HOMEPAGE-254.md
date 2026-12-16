# WeCraftMemories — modern homepage (254)

## Apply
This is an incremental **website-only** patch over website version 253 (version 252 plus the 253 homepage patch). The 253 API and admin changes must remain installed. Extract the ZIP at the website project root and overwrite the listed files. No environment, package, storage or database change is needed.

```sh
npm run build
# Restart the existing website process using your normal deployment process.
```

## Changes
- A deep-teal, high-contrast split hero with a clean single-image feature and prominent shopping CTA. Saved desktop and mobile hero uploads, text and buttons still take priority. When no image is configured, the hero uses an available catalogue category photograph and category link, or the original supplied banner as a fallback.
- Modern sans-serif hierarchy, neutral shopping surfaces, consistent spacing and restrained use of borders/shadows.
- An uncapped horizontal category rail with desktop controls, mobile swipe, accessible links and retained admin-priority category ordering/images.
- A four-product initial edit with an optional second row (up to eight per tab), real category and price data, existing purchase-safe cards and visible bag actions. Tab changes reset the expanded row. Price/stock eligibility is unchanged.
- Compact occasion shortcuts when no photo is available, cleaner budget finder, hamper cards, collection cards, customer reviews, exhibitions/gallery, journal and gifting assistance. All published section visibility/order and scheduled promotions remain effective.
- Existing header, navigation, footer, catalogue, checkout and transactional modules are untouched.

## Verification
- 162/162 Node regression tests pass, including four added source/contract tests for the modern homepage. All seven changed TSX components parse; CSS parses.
- Static HTML/CSS fixture based on the layout was inspected in Chromium at widths 1440, 1024, 768, 390 and 320 px. The fixture did not overflow horizontally; category overflow was contained and product grid/hero responsive. This was not a running Next.js application or a production catalogue test.
- Full Next.js build, application-level browser interactions and live API integration remain to be verified on the deployed environment (application dependencies and live backend were unavailable in this environment).

## Post-deploy smoke check
1. Open the homepage on desktop and mobile. Confirm header/body alignment and the saved hero copy and photos. If no hero photo was uploaded, check that the catalogue photo links to the correct category.
2. Scroll the category rail (desktop arrow controls / mobile swipe), open a category and verify its filter.
3. Switch product tabs, expand/collapse the second row, save a favourite and add an eligible product to the bag. Check the cart count.
4. Confirm saved admin section order, published visibility, scheduled promotions, live review data, hampers, exhibition counts and WhatsApp support.
5. For the strongest visual outcome, upload a genuine wide lifestyle image for desktop and a portrait or square crop for mobile using the existing Homepage Management module. No new image files are bundled in this patch.

Rollback: restore the files from the 253 website patch and remove the new test/README if desired. No data rollback is required.
