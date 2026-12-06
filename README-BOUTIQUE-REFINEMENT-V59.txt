WE CRAFT MEMORIES — BOUTIQUE REFINEMENT V59

Cumulative website-only replacement patch; includes the modern boutique and storefront trust website changes. Keep the earlier API and admin trust patches installed.

Header, navigation, main hero and supplied artwork preserved byte for byte.

Homepage: product-led hierarchy, featured products before collections, redesigned gift finder and category tiles, compact real exhibition gallery, verified review cards, no empty homepage review panel.

Exhibition units: historical opening balance of 2,500 plus actual recorded valid stall units from /storefront/info. Exhibition count is unchanged. The opening balance must represent sales not already recorded in the database; update HISTORICAL_STALL_UNITS in src/components/StorefrontTrust.tsx if that assumption changes. No database records are added or modified. The combined total is shown only when the API provides a valid count.

Product page: single responsive gallery and purchase panel, photo arrows and thumbnails, native dialog zoom with keyboard navigation, saved favourites, share, quantity controls, price/stock/discount, delivery quote, WhatsApp/contact, specifications, unit conversion, reviews and recommendations. Quick purchase dock appears when primary controls are out of view. Long descriptions are sanitized before HTML rendering. Existing cart, payment and stock logic preserved.

Deployment: extract over Version 59 website or the previous modern boutique website. Run npm run build. No new packages or database migrations. Test using your staging API: guest and logged-in Add to Bag and Buy Now, invalid price and out-of-stock states, delivery quote, multiple photographs, review data, mobile navigation and checkout.

Validation: 140 TS/TSX files passed TypeScript transpilation/syntax checks. Existing regression suite: 46 passed, 13 failed, same failures as previous boutique baseline. Updated two source-contract tests to check the new single purchase layout instead of the retired duplicate docks. Full Next.js build and live integration unavailable.
