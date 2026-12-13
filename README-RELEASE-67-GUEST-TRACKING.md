# Release 67 — Guest Order Tracking & Shipment Management

## Installation

The three release 67 patch archives are cumulative against version 65: they include all release 66 financial fixes as well as release 67 changes. If release 66 is already deployed, overwrite the same paths with these files. Back up the API, admin and website files and database before replacing files. Deploy API first, then rebuild and restart admin and website using your usual commands. No new npm dependencies or seeders are required.

API environment (production):

```env
WEB_BASE_URL=https://wecraftmemories.com
```

Local development: `WEB_BASE_URL=http://localhost:3002`. The website's `NEXT_PUBLIC_API_BASE` must point to the correct API base, e.g. `http://localhost:3000/v1` locally. The API's `ALLOWED_ORIGINS` must include the exact website origin. Keep existing SES/MailHog configuration and production reverse proxy trust settings. The API uses the public canonical domain for missing/invalid/loopback tracking email origins in production. Existing non-tracking links still use WEB_BASE_URL; set it correctly.

A dedicated stable, high-entropy `GUEST_TRACKING_SECRET` is optional but recommended on first deployment, consistent across all API instances. If absent, the existing `ACCESS_TOKEN_SECRET_CUSTOMER` is used with domain-separated HMAC. Do not share or commit the value. Keep the chosen key stable; changing it means previously derived links cannot be reconstructed for resend, though stored hashes still validate until replacement/revocation. A legacy alias is retained on first upgrade. Explicit regeneration invalidates both hashes.

The order schema adds optional fields `guestTrackingLegacyHash`, `guestTrackingNonce`, `guestTrackingRevokedAt`, and `guestTrackingLastEmailAt`. Existing orders do not need backfilling; old random links are supported and older paid website guest orders can generate links on demand. If Mongoose automatic indexes are disabled in your deployment, arrange for the optional legacy hash index in the normal database index deployment process (`db.sell_orders.createIndex({guestTrackingLegacyHash:1})`). No destructive migration or production record modification was performed by this patch.

## Staff workflow

1. Go to Sell Orders and open an eligible paid website guest order (cancelled/refunded orders are also supported).
2. In the order details, find Guest order tracking. Orders view permission displays it; Orders edit permission enables actions.
3. **Generate and email link / Resend tracking email** sends a link to the saved order email. For a pre-upgrade order, a new reproducible link is created while preserving the original legacy link. Staff never receive the raw token in the admin UI.
4. **Regenerate link** requires confirmation, invalidates old links and emails a replacement. If email fails after rotation, retry Resend; the replacement can be reconstructed. The five-minute email cooldown is cleared on a send error.
5. **Revoke access** invalidates all links and prevents public recovery until staff explicitly regenerate. The cooldown does not delay immediate revocation.
6. Use the existing Packaging and Tracking modules to create shipments, set courier partners and AWB numbers and add status updates. The website shows actual public order/shipment status records, not fabricated milestones or live carrier polling. It provides links to the configured courier websites; no courier API credentials are required.

## Customer workflow

- Open the link in the confirmation email (HTML or plain text) or use Track your order / Copy tracking link on the success page. The tracking fragment survives refresh and bookmarks. It is a bearer credential: anyone holding it can see status and shipment details. Keep it private.
- On the Track Order page, paste the full link or code. Refresh status to see new updates. Shipment cards show courier, tracking number, shipped/delivered dates and recorded shipment status history. No addresses, contact details, internal notes, costs or staff identifiers are returned.
- Lost link: select Track Order from the existing website navigation/footer, enter order number and original checkout email, and request the link. The API sends to the saved email only and returns a generic response whether or not the details matched. Check spam; if the link was revoked, contact support. Requests are IP rate limited (8/hour) and email sends have a persistent 5-minute per-order cooldown.
- Registered customers continue to use My Orders. The confirmation token is short-lived (15 minutes); the tracking token is separate and does not expire unless revoked or replaced.
- If payment has been deducted but confirmation fails, do not pay again. Verification retries reuse the original Razorpay payment only. After the short paid retry window, recover tracking by email instead.

## Acceptance checklist (staging before live)

1. Open a known old guest link and verify correct order number and status. Refresh, bookmark, open in an incognito window. Test copy success and fallback.
2. Complete a new guest Razorpay test payment with SAVE5. Verify exact financial total, success page tracking, HTML/plain-text email links, and no duplicate order or stock deduction on repeat verification.
3. Complete a zero-payable guest order and verify confirmation email and tracking link.
4. Recover the link using the correct email, then try the wrong email. Response is the same; only the matching email receives a message. Verify repeat recovery respects cooldown.
5. Open a registered, unpaid and non-website order; verify controls are unavailable. Test order-view-only staff and edit-capable staff separately.
6. Add two shipments, with a real courier and test AWB. Add public status changes; verify individual shipment history and no internal notes/costs. Deliver just one shipment; do not show the entire order as delivered.
7. Regenerate a link, verify previous links no longer work, then revoke and verify recovery is blocked. Regenerate again and verify the replacement works.
8. Confirm paid guest tracking works in production with HTTPS domain, local guest tracking works with local origin, and SES/MailHog deliver to the expected mailbox.

## Automated tests

API: `node --test tests/guest-tracking.test.js tests/order-financials.test.js tests/storefront-controller.test.js`.
Website: `node --test tests/guest-tracking.test.cjs tests/storefront-ux.test.cjs tests/order-financials.test.cjs tests/order-history-display-fix.test.cjs tests/checkout-coupon-selection.test.cjs`.
Admin: `node --test tests/guest-tracking.test.cjs tests/order-financials.test.cjs`.
These tests cover mocked persistence and email, pure helpers, actual email rendering, permission mapping and frontend contracts/syntax. They do not replace full builds, live browser testing, real MongoDB/SES or Razorpay integration testing.
