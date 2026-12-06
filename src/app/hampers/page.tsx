import { notFound } from "next/navigation";
import HampersClient from "@/components/HampersClient";
import type { Hamper } from "@/lib/hampers";
import { publicJson, listingMetadata, pageNumber, type SearchParams } from "@/lib/seo";
export const dynamic = "force-dynamic";
export async function generateMetadata({searchParams}: {searchParams: Promise<SearchParams>}) {
    return listingMetadata("/hampers", "Gift Hampers | We Craft Memories", "Discover curated handmade crochet gift hampers for birthdays and special occasions.", await searchParams);
}
export default async function HampersPage({searchParams}: {searchParams: Promise<SearchParams>}) {
    const page = pageNumber(await searchParams);
    const initial = await publicJson<{data: Hamper[]; totalRecords: number}>(`/hamper/sell?page=${page}&limit=12`).catch(()=>undefined);
    if (initial && page > Math.max(1, Math.ceil(initial.totalRecords / 12))) notFound();
    return <HampersClient key={page} initial={initial} initialPage={page} />;
}
