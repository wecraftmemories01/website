import {getWebsiteSeo} from "@/lib/websiteSeoSettings";
import type { Metadata } from "next";
import { cache } from "react";
import { PublicApiError, detailPath } from "@/lib/seo";
import { notFound, permanentRedirect } from "next/navigation";
import StallDetailClient from "@/components/stalls/StallDetailClient";
import { fetchPublicStall, formatStallRange } from "@/lib/stalls";
import { pageMetadata, seoDescription, breadcrumbSchema, exhibitionSchema } from "@/lib/detailSeo";
import { JsonLd, Breadcrumbs } from "@/components/SeoMarkup";

export const dynamic = "force-dynamic";
const getStall = cache(async (id: string) => { try { return await fetchPublicStall(id); } catch(error) { if(error instanceof PublicApiError && error.status === 404) notFound(); throw error; } });

/** Kept as [stallId] so existing Next routes continue to work. It now accepts slugs. */
type RouteProps = {
    params: Promise<{ stallId: string }>;
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({
    params,
}: RouteProps): Promise<Metadata> {
    const { stallId } = await params;
    const [stall,settings] = await Promise.all([getStall(stallId),getWebsiteSeo()]);
    const slug = stall.slug || stallId;
    const title = stall.seo?.metaTitle?.trim() || `${stall.name} | ${settings.brandName}`;
    const description = seoDescription(stall.seo?.metaDescription,stall.description,[stall.status==="completed"?`Our exhibition at ${stall.name}`:`Visit ${settings.brandName} at ${stall.name}`,stall.locationName||stall.address,formatStallRange(stall)].filter(Boolean).join(" · "));
    return pageMetadata({title,description,path:detailPath("stalls",slug),image:stall.products[0]?.image,noindex:stall.seo?.noindex===true,settings});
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
    const path=detailPath("stalls",stall.slug||stall.id);
    const crumbs=[{name:"Home",path:"/"},{name:"Exhibitions",path:"/stalls"},{name:stall.name,path}];
    const event=exhibitionSchema(stall,path);
    return <>{event&&<JsonLd value={event}/>}<JsonLd value={breadcrumbSchema(crumbs)}/><Breadcrumbs items={crumbs}/><StallDetailClient key={stallId} stallId={stallId} initial={stall}/></>;
}
