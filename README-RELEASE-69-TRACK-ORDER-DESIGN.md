# Release 69 — Track Order page layout

Incremental website-only patch, based on Version 65 with Release 68 applied.

## Install
Extract over the website project root, replacing the tracking page. No API/admin, database, environment, or dependency changes. Rebuild/restart website for production; local development normally hot-reloads.

## Changes
- The tracking page inherits the existing shared storefront canvas (maximum 1480px including responsive gutters). Removes the redundant nested 1024px max-width and horizontal padding and nested main landmark.
- Full-width heading and responsive two-column desktop layout, single-column on smaller screens. Current order status and real timeline are first, shipment cards second; recovery methods are clearly labelled. The private-link entry is under Track another order once a result is loaded.
- Refresh preserves the current card while loading; an unsuccessful refresh clears the old order and displays the error. Recovery shortcut focuses the recovery heading without changing the token URL fragment.
- All existing token, email, recovery-code, WhatsApp support and shipment APIs are retained. No new customer information is exposed.

## Verification
Run `node --test tests/track-order-layout.test.cjs tests/guest-tracking.test.cjs tests/order-financials.test.cjs tests/boutique-redesign.test.cjs tests/cart-checkout-redesign.test.cjs` with the project's installed dependencies.
Manual checks: open an existing tracking link, compare left/right edges against desktop navigation, resize to mobile, refresh, copy link, expand Track another order, exercise all recovery methods, and check single/multiple shipments. TSX transpilation and mocked browser-layout checks were performed; a full Next.js build and live API/browser interaction test are still required locally.
