import type { Metadata } from "next";
import type { WebsiteSeoSettings } from "./websiteSeoSettings";
import { plainTextFromHtml } from "./hamperDisplay";
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://wecraftmemories.com").replace(/\/+$/, "");
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/v1").replace(/\/+$/, "");
export const publicUrl = (path: string) => `${SITE_ORIGIN}${path}`;
export const detailPath = (kind: string, slug: string) => `/${kind}/${encodeURIComponent(slug)}`;
export const cleanDescription = (value?: string | null) => plainTextFromHtml(value?.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " "));
export type SearchParams = Record<string, string | string[] | undefined>;
export const pageNumber = (params: SearchParams) => {
    const n = Number(params.page ?? 1);
    return Number.isSafeInteger(n) && n > 0 && n <= 100000 ? n : 1;
};
export const tracking = (key: string) => /^(utm_|gclid$|fbclid$|msclkid$)/i.test(key);
export const isFiltered = (params: SearchParams) => Object.keys(params).some(key => key !== "page" && !tracking(key));
export const pagedPath = (path: string, page: number) => page > 1 ? `${path}?page=${page}` : path;
export function listingMetadata(path: string, title: string, description: string, params: SearchParams, settings?:WebsiteSeoSettings): Metadata {
    const page = pageNumber(params);
    const filtered = isFiltered(params);
    const pageTitle = page > 1 ? `${title} – Page ${page}` : title;
    const canonical = publicUrl(pagedPath(path, filtered ? 1 : page));
    const image = settings?.sharingImage ? new URL(settings.sharingImage,SITE_ORIGIN).href : publicUrl("/banner.png");
    return { title: pageTitle, description,
        openGraph: { title: pageTitle, description, url: canonical, siteName: settings?.brandName||"We Craft Memories", images: [image] },
        twitter: { card: "summary_large_image", title: pageTitle, description, images: [image] },
        alternates: { canonical: publicUrl(pagedPath(path, filtered ? 1 : page)) },
        ...(filtered ? { robots: { index: false, follow: true } } : {}) };
}
export class PublicApiError extends Error {
    constructor(public status: number) { super(`Public API returned ${status}`); }
}
export async function publicJson<T>(path: string, revalidate?: number): Promise<T> {
    const base = (process.env.SEO_API_BASE || API_BASE).replace(/\/+$/, "");
    const res = await fetch(`${base}${path}`, { ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }), signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new PublicApiError(res.status);
    const data = await res.json();
    if (data?.ack !== "success") throw new Error("Invalid public API response");
    return data as T;
}
