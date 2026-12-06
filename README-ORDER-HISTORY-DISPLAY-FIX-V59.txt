WeCraftMemories V59 — My Orders display fix
Apply AFTER Account & Review Refined V59 and My Orders Redesign V59.

Replace these two website components:
- src/components/ProfileClient.tsx
- src/components/ProfileOrders.tsx
The tests/order-history-display-fix.test.cjs file is optional for deployment.

Changes:
- Skip the shared account heading on the Orders tab; the order history owns the heading and Continue shopping action. Other account headings are unchanged.
- Restore Next.js optimized images for both product and hamper thumbnails (the previous patch bypassed the optimizer; API Helmet defaults can block direct cross-origin uploads). Preserve existing normalized API image URLs and show a suitable icon only if a photo is unavailable or fails to load.
- Existing account navigation, order data, totals, filters, styles, pagination and order detail links remain unchanged.

Run npm run build and deploy the website. No API/admin or dependency changes needed. If an older image is genuinely missing from the API, it cannot be restored by this UI patch. Verify the production /_next/image response if photos remain missing.

Test: node --test tests/order-history-display-fix.test.cjs tests/order-history-refinement.test.cjs tests/account-review-refinement.test.cjs
14 targeted tests passed, including mocked thumbnail rendering and TSX transpilation. Full production build and live authenticated browser verification were not performed.
