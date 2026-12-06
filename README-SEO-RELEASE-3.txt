WE CRAFT MEMORIES — SEO RELEASE 3 / WEBSITE
Incremental patch: Version 61 plus Release 1 and Release 2; includes no CSS replacement or dependency additions. Merge any later header/home/product/hamper changes before replacing files. Existing brand palette, layout container, product cards, cart, checkout and product URLs are retained.

DEPLOY: Update API and create collection indexes/permissions first. Extract this ZIP at website project root. Retain NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_API_BASE and optional SEO_API_BASE already in use. Run npm run build, deploy normally. No new environment variables.

PUBLIC ROUTES
/collections — server-rendered directory of listed collections; noindex if empty or all listed collections are noindex.
/collections/[slug] — server-rendered collection with shared product cards and hamper quick-add controls, banner, introduction/content, breadcrumb, CollectionPage + ItemList JSON-LD, canonical and social metadata, filtered sorting/type/in-stock controls and crawlable pagination. Unknown and unpublished URLs return 404; historical public aliases redirect permanently. Empty collections are noindex, and non-canonical filtered/sorted URLs are noindex. Paginated pages have their own canonical URL. Existing theme filter URLs remain valid. Homepage featured collections appear in the existing theme section; mapped themes link to collection pages, otherwise use existing filters. Header/footer link to directory in server HTML; optional individual header dropdown entries load from public API in the browser. Relevant collection links on product/hamper detail pages are server-rendered. Existing product SEO remains intact.

SITEMAP
/sitemap.xml includes /sitemaps/collections.xml alongside the prior four groups. The directory and eligible collection URLs are generated from API results; draft/archived/empty/noindex collections are not included. If all starter records remain drafts, the new child sitemap is intentionally empty. Sitemap cache can take up to five minutes to refresh, plus hosting/CDN cache. Existing Search Console main sitemap submission does not need to be replaced.

POST-DEPLOY CHECKS
1. Create/publish a useful collection in Admin. Verify /collections and its individual URL, current products/stock/price, cover image, cart and favourites. Check mobile header and desktop dropdown.
2. Verify old slug redirect on staging, and excluded/hidden item disappearance; confirm noindex settings and draft 404.
3. Check /sitemap.xml and /sitemaps/collections.xml. Use Search Console Test Live URL for a published collection. Validate breadcrumb/structured data using Google Rich Results Test and Schema.org Validator. CollectionPage and ItemList may not appear as dedicated rich results.
4. Do not publish all seeded drafts automatically; review and improve their unique content first.

VALIDATION: 90 website tests passed, 13 baseline failures unchanged (Release 2 independently reproduced: 86 passes, 13 failures). Four new website collection tests passed. Modified TS/TSX syntax transpile checks passed. Full dependency-based typecheck, Next.js production builds, live browser checks and production database tests have not been run in this environment.
