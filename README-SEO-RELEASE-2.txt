WeCraftMemories SEO Release 2 (incremental replacement files)
=============================================================
Baseline: Version 61 Admin + Version 61 API and Website with the Release 1 ZIPs applied.
Back up code and database. Apply API first, then website, then Admin. Preserve all .env values.
No npm dependencies were added. Run your normal builds and check staging before production.
No seed or destructive data migration. Existing saved SEO is preserved; optional values default safely.
This patch does not contain the entire project or re-copy unchanged Release 1 files.

Website
-------
Preserve NEXT_PUBLIC_SITE_URL=https://wecraftmemories.com and your existing production API base. Ensure the API release is running before deploying the website. Build with npm run build.
Changes: homepage metadata and headings, detail metadata, canonical/robots/social previews, Product/Offer/BreadcrumbList, Organization/OnlineStore/WebSite, optional single-day public Event markup (India IST), primary and existing gallery-title alt text, initial related items. No CSS files changed. Long product descriptions are rendered as safe text before hydration and sanitised HTML after hydration.
The deployed homepage HTML shared in Search Console differed from the supplied Version 61 + Release 1 source layout; this patch follows the supplied code. If there have been other local changes to these files, merge the relevant changes instead of blindly overwriting.
Validate rendered homepage canonical, representative product/hamper/stall metadata and schema, noindex sitemap removal, old slug redirects, image display, cart and checkout. Run Google Rich Results Test on representative pages.
Website regression suite: 86 passed, same 13 pre-existing failures (baseline independently reproduced: 81 passed, 13 failed). Full Next.js build, browser testing and production crawling not run here.
