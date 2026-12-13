# Release 71 — Order confirmation design

Incremental website-only patch for Release 70 (with Release 68 and 69 already applied). Extract into the website project root, preserving paths. No API, admin, environment, schema, migration or dependency changes.

## Changes
- Shared confirmation view inherits the 1480px storefront container rather than capping its content at 1160px. Both registered and guest confirmation pages align with the website shell.
- Guest access is passed into the shared confirmation layout and appears below the confirmation banner and order metadata, alongside the order summary at desktop widths. Registered customers never see this guest section.
- Consistent section heading, buttons, recovery-code and WhatsApp panels, responsive wrapping and clipboard feedback. Recovery assistance remains available when the confirmation details cannot load.
- Guest credentials are excluded from the ordinary browser Print view; use Download PDF receipt to save the private credentials. WhatsApp continues to open a customer-initiated draft, requiring Send.
- The existing financial, payment, receipt and tracking functions are unchanged. No order data is modified.

## Verify
1. Replace the two component files and restart the website development server if needed. On production run the existing website build and restart procedure.
2. Place a guest test order without email (with WhatsApp preference), and check the confirmation layout at desktop and mobile widths. Check Track your order, Copy tracking link, Copy recovery code, Download PDF receipt and WhatsApp self-save.
3. Check a registered customer confirmation: full shared width and no guest access card.
4. Check an expired guest confirmation with a previously saved tracking credential: error state and recovery actions remain available.

## Tests
`node --test tests/order-confirmation-layout.test.cjs tests/guest-tracking.test.cjs tests/order-financials.test.cjs tests/track-order-layout.test.cjs tests/order-history-refinement.test.cjs`
22 selected tests passed in the development environment. TSX transpilation passed. Chromium layout checks used rendered component markup with mock order data, stub icons and product images at 320, 390, 768, 1024, 1280, 1440 and 1920 pixels for guest, registered and error states. No horizontal overflow detected. Full Next.js production build and live end-to-end checkout are not verified.
