WeCraftMemories V59 — My Orders refinement
Base: wecraft-website-59-account-review-refined.zip applied to the V59 website.
This ZIP contains only the incremental changes for My Orders. Extract over the current website project. Keep prior admin, API, and website updates installed.

Files:
- src/components/ProfileOrders.tsx: redesigned responsive order history
- src/app/profile/account.css: scoped order-history styling; previous account CSS retained
- src/lib/orderHistory.ts: line aggregation, amounts, status presentation
- tests/order-history-refinement.test.cjs: targeted tests

Behavior:
- Order history remains authenticated through the existing API client and paginated GET /sell_order/orders.
- Search and advanced filters apply only to the currently loaded page, because the V59 API ignores those query parameters. The UI explains that scope. No API changes.
- Stored finalPayableAmount is authoritative, including zero; legacy missing totals are calculated from subtotal, discounts and charged delivery.
- Products and hampers remain separate, with correct links and quantity/line amounts. Missing or failed images have a neutral icon fallback.
- Price breakdown and extra items expand independently. Actual status from the API is preserved; no guessed tracking dates.
- The existing order-detail destination, header, homepage, profile overview, auth, checkout and database are unchanged.

Deployment:
1. Extract over the website project with the Account & Review Refined patch installed.
2. npm run build
3. node --test tests/order-history-refinement.test.cjs
4. Test authenticated orders on desktop and mobile, including multi-item orders, discounts, delivery refunds, hampers and pagination.

Validation in this environment: 4 targeted tests passed; 56 passing and the same 13 pre-existing failing tests across tests/*.cjs. Changed TS/TSX transpilation and strict helper type check passed. Static browser fixture tested at 320, 390, 768, 1024, 1440px with no measured overflow in order controls/cards; native price breakdown opened successfully. Full Next production build and live authenticated API/React interactions not tested (dependencies unavailable).
