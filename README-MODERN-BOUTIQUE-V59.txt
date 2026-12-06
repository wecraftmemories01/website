WE CRAFT MEMORIES — MODERN BOUTIQUE STOREFRONT (VERSION 59)

This ZIP is a cumulative website-only replacement package built from wecraft-website-59.zip plus wecraft-website-59-storefront-trust.zip. It includes the previous trust website files so the earlier design need not be reapplied. It does NOT include the API or Admin files. The earlier storefront-trust API patch must be deployed for reviews, analytics, private guest tracking and business data. Keep the earlier Admin trust patch for staff management. Do not overwrite this redesign with the older website trust ZIP.

WHAT CHANGED
- Editorial display typography, warm cream/coral/yellow/lilac colours with the existing teal brand and original logo.
- Responsive hero uses the original supplied product artwork, cropped and compressed to WebP. It is visible on mobile and desktop.
- Persistent search, navigation with order tracking, mobile menu, cart/auth synchronization, delivery PIN access.
- Real featured category shortcuts (shown when at least two categories appear in top product data), budget shortcuts, occasion searches, collections, real product and hamper grids, real exhibition photos and approved reviews.
- Cleaner listing, price/filter chips, optional desktop sidebar, existing filtering and sort contracts, mobile-friendly product cards and guarded add-to-bag.
- Product details: purchase actions, quantity, delivery quote and support are in the purchase area, and Buy now is available in both layouts. Existing guest/signed-in checkout routing and stock/price checks retained. The mobile fixed dock is simpler.
- Hamper details and listing, cart, account shared styles, checkout, footer, and a compact analytics consent notice. Optional PWA install suggestion is now only shown in the account profile, rather than interrupting buying.
- No Our Story page, no fabricated reviews, no new payment options, and no new npm dependencies.

DEPLOY
1. Back up the website project and deploy the previous storefront-trust API changes if not yet installed. Run the associated API tests and RBAC setup (see original deployment guide).
2. Extract this archive at the website project root, replacing files as prompted. Preserve existing environment files and other local changes. Review conflicts if you have edited these same files since Version 59.
3. Run npm ci if you need to restore dependencies from the existing package-lock, then npm run build. Restart/deploy the website. Do not apply the older website trust archive afterward.
4. Staging smoke tests: mobile/desktop browsing, real categories and search, product stock and prices, guest and signed-in cart, Buy now (single-item and mixed-cart cases), hamper notes, coupon/shipping, Razorpay payment, reviews, WhatsApp configuration, order tracking, staff dashboard and analytics consent.

VALIDATION
- All website TS/TSX sources syntax/transpilation checked with TypeScript; no full typecheck or Next.js build (dependencies unavailable in this environment).
- 6 new static regression tests passed. Full existing + new suite: 46 pass / 13 fail (59 tests). All 13 failing test names also fail on unmodified V59 + previous trust patch; none newly introduced. Those tests concern old hamper-image and Next config assumptions, initial cart skeleton, consent expression and hamper-note markup. These are not claimed fixed; investigate in staging. Existing layout-width test updated intentionally from 1760px to 1480px; all other old tests retained.
- Static browser previews generated from the new header, hero, and gift finder markup and compiled Tailwind/CSS with mocked React/Next/icon adapters and real original assets. Tested 320, 390, 768, 1100 and 1440 px viewport widths; no horizontal overflow detected and images loaded. This is not a live running Next application; dynamic categories/products, API data, browser interactions and production payments were not exercised in the preview.
