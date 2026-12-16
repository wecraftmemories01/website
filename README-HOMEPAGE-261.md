# WeCraftMemories 261 — Modern hero banner

Apply this website-only patch over website version 260. Extract at the project root, replacing the files at their existing paths. No admin or API update, environment variable, database change or dependency is needed. Run `npm run build` for production and restart the website (or restart the local dev server).

## What changed
- Removed the enclosing beige hero panel and reduced headline size and tracking; the headline no longer has the old 12-character width cap.
- A rounded media stage uses a softly blurred copy of the same photograph to fill excess space while keeping the original photograph fully visible (`object-contain`). This does not generate or modify product photos. The decorative duplicate is hidden from assistive technology and uses the existing image optimizer.
- Product/collection caption and destination are integrated into the photo stage. Controls are overlaid, rather than using a separate bottom bar. Mobile uses compact controls and the same accessible names.
- Fixed copy and links, five-second image rotation, pause/play, manual navigation, reduced motion, selected product order, category fallback, and custom desktop/mobile image overrides remain intact. Existing uploads retain their previous cover behavior.
- Version 260's preview uses the same HomeIntro/HeroClient and stylesheet, so no admin changes are required. The trust strip, all other homepage sections, cart and checkout are unchanged.

## Verification
1. In Homepage Management, select and publish two or more eligible banner products, keeping custom image fields blank for the carousel.
2. Open the homepage and verify selected order, product link, automatic rotation after five seconds, manual arrows, dots, pause/play, and constant hero text.
3. Check single-product and custom image modes, and mobile layout.
4. Open Show preview in admin and verify that unsaved changes use the new design.

## Tests and limits
180/180 reconstructed website regression tests passed using Node and globally installed TypeScript/PostCSS. Chromium static fixtures rendered the updated HeroClient markup with homepage CSS, checking horizontal overflow and image/controls/caption geometry at 320, 390, 768, 1024 and 1440 px for two slides, eight slides, one slide, long headings, custom uploads and no-product fallback. The accompanying screenshot previews use the sunflower image cropped from the supplied screenshot, with a simplified header and trust strip; not a live storefront. Full Next.js build, hydration, API integration, actual Next.js image loading, and live admin popup remain unverified in this environment. For the best photo quality, use high-resolution original product or lifestyle photographs.
