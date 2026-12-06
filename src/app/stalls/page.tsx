import { fetchPublicStalls } from "@/lib/stalls";
import { publicUrl } from "@/lib/seo";
import type { Metadata } from "next";
import StallsClient from "@/components/stalls/StallsClient";

export const metadata: Metadata = {
    alternates: { canonical: publicUrl("/stalls") },
    title: "Visit Our Stalls & Pop-Ups | We Craft Memories",
    description:
        "Come meet We Craft Memories in person! Discover upcoming, ongoing and past pop-up stalls, locations, timings and handmade products on display.",
};

export const dynamic = "force-dynamic";
export default async function StallsPage() {
    const initial = await fetchPublicStalls().catch(()=>undefined);
    return <StallsClient initial={initial} />;
}