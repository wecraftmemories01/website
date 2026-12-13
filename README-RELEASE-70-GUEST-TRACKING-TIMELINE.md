# Release 70 — Guest tracking timeline fix

Incremental patch: API requires Release 68; website requires Release 69. Apply over the existing files, not the original Version 65 archive alone.

The tracking header previously derived the current status from shipment events but the main history returned only order-level events. The API now merges public order and existing-shipment events, newest recorded date first, with a one-based shipment number for scoped events. Inactive historical events are retained, removed events and orphan shipment events are excluded. Recorded shipment dates can supply missing milestones. Multiple shipment summaries are not treated as historical events. Internal notes and database identifiers remain private. The website shows shipment numbers and distinguishes the latest recorded update from the current order summary.

Deploy API patch and restart API; deploy website patch, rebuild/restart website (development: refresh/restart if needed). No admin, database, environment or dependency changes. Existing links and recovery codes remain valid.

Test: open an existing guest tracking link for an order with shipment statuses, click Refresh status, confirm In Transit or subsequent status appears in Order updates, then add a shipment status in Admin and refresh. Verify multiple shipment numbers and that removed statuses do not appear. No new order needed.

Selected automated tests: API 40 passed; website 14 passed; API syntax and TypeScript transpilation passed. Live MongoDB, browser and production build not tested. Actual event dates/order depend on stored records; this patch does not rewrite historical dates.
