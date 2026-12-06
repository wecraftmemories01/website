import {getWebsiteSeo} from "@/lib/websiteSeoSettings";
import { notFound } from "next/navigation";
import "./catalog.css";
import { Suspense } from "react"
import ProductsClient from "../../components/ProductsClient"

const metadataDefaults = {
    title: "Shop Handmade Crochet Gifts & Cute Decor | WeCraftMemories",
    description:
        "Browse adorable handmade crochet toys, amigurumi gifts, sunflower decor, and unique handcrafted items at WeCraftMemories. Find the perfect cute gift today.",
};

import { publicJson, listingMetadata, pageNumber, isFiltered, type SearchParams } from "@/lib/seo";
import type { Product } from "@/types/product";
export const dynamic = "force-dynamic";
export async function generateMetadata({searchParams}: {searchParams: Promise<SearchParams>}) {
    const settings=await getWebsiteSeo();
    return listingMetadata("/products", metadataDefaults.title.replace("WeCraftMemories",settings.brandName), metadataDefaults.description.replace("WeCraftMemories",settings.brandName), await searchParams,settings);
}
export default async function ProductsPage({searchParams}: {searchParams: Promise<SearchParams>}) {
    const query = await searchParams;
    const page = pageNumber(query);
    const initial = isFiltered(query) ? undefined : await publicJson<{productData: Product[]; totalRecords: number}>(`/product/sell?page=${page}&limit=16`).catch(()=>undefined);
    if (initial && page > Math.max(1, Math.ceil(initial.totalRecords / 16))) notFound();
    return (
        <Suspense fallback={<div className="wcm-catalog" aria-busy="true"><div className="wcm-catalog-intro"><div><span className="boutique-kicker">THE HANDMADE COLLECTION</span><h1>Little things to love.</h1><p>Loading the collection…</p></div></div><div className="wcm-catalog-grid">{Array.from({length:8},(_,i)=><div key={i} className="wcm-catalog-skeleton" />)}</div></div>}>
            <ProductsClient key={initial ? `catalog-${page}` : "filtered"} initial={initial} />
        </Suspense>
    )
}