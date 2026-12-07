WeCraftMemories V66 - Public stall calendar status correction
Apply to website V65 (or later compatible code).

A stall is ongoing only on an explicitly scheduled calendar day (Asia/Kolkata), upcoming when its next session is in the future, and completed after its last session. Explicit admin completion remains authoritative. This affects list and detail fetches and the list tab counts. A scheduled day is considered ongoing for the full day, regardless of opening hours, as before.
Nonconsecutive dates display separately; only consecutive dates are combined into a range. Summary dates and unique day count derive from schedule entries.

Kokan Bazaar screenshot shows 25 Dec 2025 - 27 Dec 2026 with three scheduled days. Verify every date in Admin > Stall > Kokan Bazaar > Edit. If the intended event is 25-27 Dec 2026, correct any erroneous year there. The patch does not infer or change stored dates.

Deploy the matching API V66 patch as well to align public API statuses. No npm dependencies, environment changes, database migrations or AWS changes are needed. Build and deploy using the existing process. Full production build and live database checks remain to be done on your server.
Tests: node --test tests/stall-calendar-status.test.cjs (requires installed TypeScript dependency).
