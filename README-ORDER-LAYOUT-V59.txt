WeCraftMemories V59 — Account / My Orders heading and header width fix

Apply after the Account & Review Refined, My Orders Redesign and Orders Display Fix patches. Extract at website project root. This patch includes the current versions of the changed profile, orders and stylesheet files, including the prior optimized-image correction. No API, database or dependencies changed.

My Orders: a compact breadcrumb replaces the outer account hero only when the orders view is ready. The orders view owns its H1 and single Continue shopping action. The account overview and other tabs keep their existing layout. Account loading/error states retain the account heading. Order cards, data fetching, price breakdown, pagination and image optimizer are retained.

Header: explicit responsive grid areas, constrained container, shrinkable search field and nonshrinking action controls. Existing logo, links, colours, menu, search, authentication, cart and delivery logic are preserved.

Validation: 22 targeted tests passed (order history, display, account and boutique). A static Chromium layout fixture with sample orders and representative header markup passed bounding-box checks at 320, 390, 768, 1024, 1100, 1280, 1440 and 1612 px. This is not a full Next.js browser test. Run npm run build in the installed website project and verify authenticated orders and header on desktop/mobile. Existing filters remain current-page only.
