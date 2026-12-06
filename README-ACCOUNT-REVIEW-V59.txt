WeCraftMemories Version 59 — account hub and review invitation repair

This cumulative website-only patch includes the earlier boutique-refined patch.
The approved header, menu, homepage hero, and exhibition statistics are unchanged.

Extract into the website root and overwrite the matching files. Keep the previous
Admin/API storefront trust patches installed. Run npm run build and restart/deploy
 the website. Check NEXT_PUBLIC_API_BASE points to the deployed API including /v1
 (production example: https://api.wecraftmemories.com/v1). The value is built into
 the browser bundle and changes require a new build.

Review troubleshooting:
- /review must load as a public page, without requiring login.
- The link must include its complete 64-character code after #.
- A valid invitation is posted to /v1/storefront/review/invitation. No token is sent
  in the request URL. The backend must have the storefront routes deployed and
  permit the website origin through CORS.
- The new page retains the code in the current history entry before removing it
  from the address bar. Reload can reuse that entry; new visits can paste the
  original link or code. Successful submission clears the stored code.
- Links expire after 30 days and are invalidated when regenerated, submitted or
  the underlying purchase becomes ineligible. Generate a new private link for an
  eligible purchase in Admin > Online Store if needed. Never publish review links.
- If the review route still returns a website 404, verify deployment and routing.
  If the page opens but cannot connect, check the network request status and CORS.

Account testing: signed-in customer, zero orders, recent orders, order detail link,
URL tab navigation, favourites pagination, add/edit/delete/set-default address,
profile details, email verification, password change, logout, mobile layout.
Review testing: fresh valid invitation, refresh, missing/invalid/expired code,
API/network failure and retry, photo upload, consent, successful moderation queue.

Validation: 142 TS/TSX files syntax/transpilation checked, six new focused tests
passed; full suite 52 passed and 13 failed (same failures as preceding baseline).
No full production build or real authenticated browser/API testing in this environment.
