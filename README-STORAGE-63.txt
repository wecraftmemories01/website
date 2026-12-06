VERSION 63 | FILE STORAGE WEBSITE
Apply after version 62. Run npm ci and npm run build as usual.
No change to website environment is required for the initial local deployment.
Existing API /uploads/ image URLs are preserved. After AWS cutover the API sends
307 redirects to the configured CDN, or serves S3 directly if no CDN is configured.
Next image remote patterns include cdn.wecraftmemories.com. Optional
NEXT_PUBLIC_MEDIA_ORIGIN can allow another exact CDN hostname at build time.
Do not change NEXT_PUBLIC_API_BASE or NEXT_PUBLIC_HAMPER_IMAGE_ORIGIN for this
migration; keeping the API host preserves indexed URLs and Merchant selections.
Verify optimized public product and hamper images, galleries, collections, journal,
review photos and SEO feeds after the production provider switch.
