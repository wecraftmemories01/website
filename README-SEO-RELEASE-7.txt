WECRAFTMEMORIES | Release 7 - Website
Apply after updated API, on top of Release 6 and hamper slug build correction.
No new dependencies or environment variables. Original photographs and brand styling retained.
Use existing production environment settings. Run npm ci, node --test tests/*.test.cjs, npm run typecheck, npm run lint, npm run build.
All 115 website regression tests passed using available TypeScript compiler. Full dependency-based typecheck and Next build unavailable here because npm packages are not cached.
Before and after deployment run from this website project with Node 20+:
  node scripts/measure-website-performance.mjs --runs 3 --output before.json
  node scripts/measure-website-performance.mjs --runs 3 --output after.json
Optional --path /products/actual-public-slug. Use identical URLs and network. Script measures HTTP headers latency, total response and decoded body bytes, not browser LCP/INP/CLS. Use PageSpeed Insights separately. Do not run with customer or authenticated URLs.
Verify mobile navigation, images, live prices, cart IDs and count, login/logout, delivery quote, checkout, merchant feed, collection and journal pages, structured data and sitemap. No shared cache added for stock, prices or customer state.
