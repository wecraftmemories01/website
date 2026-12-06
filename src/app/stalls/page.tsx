import { fetchPublicStalls } from "@/lib/stalls";
import { getWebsiteSeo } from "@/lib/websiteSeoSettings";
import { pageMetadata } from "@/lib/detailSeo";
import type { Metadata } from "next";
import StallsClient from "@/components/stalls/StallsClient";

export async function generateMetadata(): Promise<Metadata> {
    const settings=await getWebsiteSeo();
    return pageMetadata({title:`Visit Our Stalls & Pop-Ups | ${settings.brandName}`,description:`Come meet ${settings.brandName} in person! Discover upcoming, ongoing and past pop-up stalls, locations, timings and handmade products on display.`,path:"/stalls",settings});
}

export const dynamic = "force-dynamic";
export default async function StallsPage() {
    const initial = await fetchPublicStalls().catch(()=>undefined);
    return <StallsClient initial={initial} />;
}