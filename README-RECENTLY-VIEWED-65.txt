WeCraftMemories Website — v65 Recently viewed image rendering fix
Baseline: website v62 + v63 storage patch + v64 recently viewed patch.
This cumulative patch includes v64's history helper and product detail changes.
Apply after v63 (or v64). Replace files at their relative paths.

Root cause: Recently viewed used a raw <img> pointing to the API origin.
The API uses Helmet's default Cross-Origin-Resource-Policy: same-origin.
The browser may therefore block localhost:3000 images on localhost:3002,
whereas the product cards use Next's same-origin image optimizer.
The fix uses next/image with fill and responsive sizes, just like the working
product cards. No API security headers or storage settings are changed.
The v64 history repair, gallery fallbacks and API recovery remain in place.

Local: stop npm run dev, replace files, then restart npm run dev.
Open two products, reload, and check Recently viewed without clearing localStorage.
In browser Network, the thumbnail requests should now use /_next/image?url=...
If any still fail, inspect the optimizer response status and message.
Production: npm run build, then deploy with your normal procedure.

Tests: node --test tests/recently-viewed-images.test.cjs (10 tests)
Full suite: node --test tests/*.test.cjs (125 tests passed in isolated tooling).
Tests include mocked component rendering and fallback behavior, not a running
Next.js server or actual browser. Full build/live checks remain necessary.
No Admin, API, database, AWS or environment changes required.
