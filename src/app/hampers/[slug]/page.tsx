import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import HamperDetailClient from "@/components/HamperDetailClient";
import type { Hamper } from "@/lib/hampers";
import { resolveHamperImageUrl } from "@/lib/hamperDisplay";
import { publicJson, PublicApiError, publicUrl, detailPath, cleanDescription } from "@/lib/seo";
export const dynamic = "force-dynamic";
const get = cache(async (slug: string) => {
    try {
        const {hamper} = await publicJson<{hamper: Hamper}>(`/hamper/sell/${/^[a-f0-9]{24}$/i.test(slug) ? "" : "slug/"}${encodeURIComponent(slug)}`);
        if (!hamper) throw new Error("Invalid hamper payload");
        return hamper;
    } catch (error) { if (error instanceof PublicApiError && error.status === 404) notFound(); throw error; }
});
type Props = {params: Promise<{slug: string}>; searchParams: Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {slug} = await params; const h = await get(slug);
    const title = h.seo?.metaTitle?.trim() || `${h.hamperName} | We Craft Memories`;
    const description = cleanDescription(h.seo?.metaDescription) || cleanDescription(h.shortDescription) || `Explore ${h.hamperName}, a curated gift from We Craft Memories.`;
    const url = publicUrl(detailPath("hampers", h.seo?.slug || h.hamperId));
    const image = resolveHamperImageUrl(h.hamperImage);
    return {title, description, alternates:{canonical:url}, openGraph:{title,description,url,siteName:"We Craft Memories",images:image?[image]:[]}, twitter:{card:"summary_large_image",title,description,images:image?[image]:[]}};
}
export default async function Page({params, searchParams}: Props) {
    const {slug} = await params; const h = await get(slug);
    if (h.seo?.slug && slug !== h.seo.slug) {
        const q = new URLSearchParams(); for (const [k,v] of Object.entries(await searchParams)) { if (Array.isArray(v)) v.forEach(x=>q.append(k,x)); else if (v !== undefined) q.append(k,v); }
        permanentRedirect(detailPath("hampers",h.seo.slug)+(q.size?`?${q}`:""));
    }
    return <HamperDetailClient key={h.hamperId} initial={h} />;
}
