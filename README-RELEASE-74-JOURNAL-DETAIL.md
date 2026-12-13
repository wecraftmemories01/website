# Release 74 — Journal detail redesign (Website)

Apply these files relative to the root of the Release 71 website (or its later unchanged Journal implementation). This incremental patch does not contain earlier order-related patches.

## Changes
- Full shared storefront width, with a unified editorial hero and aligned article text. The cover uses a responsive crop with existing image fallbacks.
- Approximate reading time (200 words/minute), and a server-rendered reading guide that links to published heading blocks and available related sections.
- Readable paragraph measure, section headings, lists and quotes; published text remains escaped.
- Dedicated shopping area reuses the existing ProductCardClient and HamperQuickAddButton; collection/exhibition links and related stories remain available.
- Shared JournalCard also gets equal-height content and improved heading hierarchy for related stories; this lightly improves the home and listing cards too.
- Text-only and unlinked articles do not render empty cover/commerce sections.

## Deployment
1. Extract into the website root, replacing the included source files and adding the helper/test.
2. Run `node --test tests/journal.test.cjs tests/journal-detail-layout.test.cjs tests/seo-collections.test.cjs`.
3. Run your normal `npm run build` and restart in production. No new dependency, API, schema or environment change is needed.
4. Check a published article with products, a text-only article, and a long article on desktop/mobile. Verify the reading guide, live product images, cart actions, related links, and canonical redirect.

## Verification here
13 selected automated tests passed (including JSX transpilation). 18 Chromium layout checks passed using rendered mock markup and compiled storefront CSS: 320, 390, 768, 1024, 1440, 1920 px, across complete, text-only and long-text cases. Header reference, image and product interactions were mocked; full Next.js build and live API/cart interaction were not run.
