import { publicUrl, detailPath } from "./seo";
export const groups = ["pages", "products", "hampers", "stalls", "collections", "journal"] as const;
const entities: Record<string, string> = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"};
const escapeXml = (s: string) => s.replace(/[&<>"']/g, c => entities[c]);
const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
const ns = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
export function sitemapIndex() {
    return `${declaration}<sitemapindex ${ns}>${groups.map(group => `<sitemap><loc>${escapeXml(publicUrl(`/sitemaps/${group}.xml`))}</loc></sitemap>`).join("")}</sitemapindex>`;
}
export function urlset(entries: { path: string; lastModified?: string }[]) {
    return `${declaration}<urlset ${ns}>${entries.map(e => {
        const date = e.lastModified ? new Date(e.lastModified) : null;
        return `<url><loc>${escapeXml(publicUrl(e.path))}</loc>${date && Number.isFinite(date.getTime()) ? `<lastmod>${date.toISOString()}</lastmod>` : ""}</url>`;
    }).join("")}</urlset>`;
}
export function xmlResponse(xml: string) {
    return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=60, s-maxage=300" } });
}
export function detailEntries(kind: string, entries: { slug: string; lastModified?: string }[]) {
    return Array.from(new Map(entries.filter(e => typeof e.slug === "string" && e.slug.trim()).map(e => [e.slug, { path: detailPath(kind, e.slug), lastModified: e.lastModified }])).values());
}
