We Craft Memories | SEO Release 6 | Website incremental patch
Apply after Release 5 and hamper settings duplicate-declaration correction. Deploy API first, then npm run build and deploy.
Public /journal and /journal/[slug] pages, /sitemaps/journal.xml, header/footer links and up to three featured article cards on homepage. Existing public site container, product/hamper card components and brand colours reused.
Article metadata, BlogPosting and BreadcrumbList, canonical old slug redirects, noindex rules, pagination and related article/collection/exhibition links are server-rendered. Drafts, future schedules and archives are not public. Category filters noindex; empty directory noindex. Main sitemap submission is unchanged.
Use your existing NEXT_PUBLIC_SITE_URL and NEXT_PUBLIC_API_BASE (and SEO_API_BASE if configured). No new dependencies. Existing checkout, Merchant feed, and product/hamper routes are unchanged.
Test production build, public article pages, mobile layout, stock/price behaviour and Search Console inspection. Full build and live database/browser verification were not available in the development environment.
