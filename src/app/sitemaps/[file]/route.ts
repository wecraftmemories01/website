import { publicJson } from "@/lib/seo";
import { groups, urlset, xmlResponse, detailEntries } from "@/lib/sitemapXml";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    const kind = groups.find(group => `${group}.xml` === file);
    if (!kind) return new Response("Not found", { status: 404 });
    if (kind === "pages") return xmlResponse(urlset(["/", "/products", "/hampers", "/stalls", "/contact", "/shipping", "/returns", "/privacy", "/terms"].map(path => ({path}))));
    try {
        const { entries, includeDirectory } = await publicJson<{entries: {slug: string; lastModified?: string}[]; includeDirectory?: boolean}>(`/seo/sitemap/${kind}`);
        if (!Array.isArray(entries) || entries.length > 50000) throw new Error("Invalid sitemap response");
        return xmlResponse(urlset([...((kind === "collections" || kind === "journal") && includeDirectory ? [{path:`/${kind}`}] : []),...detailEntries(kind, entries)]));
    } catch (error) {
        console.error("Sitemap unavailable", kind, error);
        return new Response("Sitemap temporarily unavailable", {status:503, headers:{"Retry-After":"300", "Cache-Control":"no-store"}});
    }
}
