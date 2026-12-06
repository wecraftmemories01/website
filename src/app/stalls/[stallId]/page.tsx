import type { Metadata } from "next";
import { cache } from "react";
import { PublicApiError, cleanDescription } from "@/lib/seo";
import { notFound, permanentRedirect } from "next/navigation";
import StallDetailClient from "@/components/stalls/StallDetailClient";
import { fetchPublicStall, formatStallRange } from "@/lib/stalls";
import { publicImageUrl } from "@/lib/publicImageUrl";

export const dynamic = "force-dynamic";
const getStall = cache(async (id: string) => { try { return await fetchPublicStall(id); } catch(error) { if(error instanceof PublicApiError && error.status === 404) notFound(); throw error; } });

/** Kept as [stallId] so existing Next routes continue to work. It now accepts slugs. */
type RouteProps = {
    params: Promise<{ stallId: string }>;
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};
const SITE_ORIGIN = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://wecraftmemories.com"
).replace(/\/+$/, "");

export async function generateMetadata({
    params,
}: RouteProps): Promise<Metadata> {
    const { stallId } = await params;
    const stall = await getStall(stallId);
    const slug = stall.slug || stallId;
    const canonicalUrl = `${SITE_ORIGIN}/stalls/${encodeURIComponent(slug)}`;
    const title = `${stall.name} | Visit We Craft Memories`;
    const description = cleanDescription(stall.description) || [
        `Visit We Craft Memories at ${stall.name}`,
        stall.locationName || stall.address,
        formatStallRange(stall),
        "Explore handmade gifts, directions and daily opening hours.",
    ]
        .filter(Boolean)
        .join(" · ");

    const image = publicImageUrl(stall.products[0]?.image);

    return {
        title,
        description,
        alternates: { canonical: canonicalUrl },
        openGraph: {
            type: "website",
            title,
            description,
            url: canonicalUrl,
            siteName: "We Craft Memories",
            ...(image ? { images: [{ url: image }] } : {}),
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            ...(image ? { images: [image] } : {}),
        },
    };
}

export default async function StallDetailPage({
    params,
    searchParams,
}: RouteProps) {
    const { stallId } = await params;
    const stall = await getStall(stallId);
    if (stall.slug && stall.slug !== stallId) {
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries((await searchParams) || {})) {
            if (Array.isArray(value)) value.forEach(item => query.append(key, item));
            else if (typeof value === "string") query.append(key, value);
        }
        permanentRedirect(`/stalls/${encodeURIComponent(stall.slug)}${query.size ? `?${query}` : ""}`);
    }
    return <StallDetailClient key={stallId} stallId={stallId} initial={stall} />;
}
