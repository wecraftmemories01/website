"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import api from "@/services/api";
import { publicImageUrl } from "@/lib/publicImageUrl";

type SavedItem = { favouriteId: string; product: { _id: string; publicName?: string; productName?: string; productImage?: string; } };
const LIMIT = 12;

export default function ProfileFavourites({customerId}: {customerId: string}) {
    const [items,setItems] = useState<SavedItem[]>([]);
    const [page,setPage] = useState(1);
    const [total,setTotal] = useState(0);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState(false);
    const [retry,setRetry] = useState(0);
    useEffect(()=>{
        const controller = new AbortController();
        setLoading(true); setError(false);
        api.get(`/favourite_product/${encodeURIComponent(customerId)}`, {params:{page,limit:LIMIT},signal:controller.signal}).then(({data})=>{
            if(controller.signal.aborted) return;
            if(data?.ack!=="success" || !Array.isArray(data.favouritesData)) throw new Error("Unable to load favourites");
            const count = Number(data.totalRecords ?? data.favouritesData.length);
            setTotal(count);
            if(page>Math.max(1,Math.ceil(count/LIMIT))) {setPage(Math.max(1,Math.ceil(count/LIMIT)));return;}
            setItems(data.favouritesData.filter((item: SavedItem)=>item.product?._id));
        }).catch(()=>{if(!controller.signal.aborted) setError(true);}).finally(()=>{if(!controller.signal.aborted) setLoading(false);});
        return ()=>controller.abort();
    },[customerId,page,retry]);
    const pages = Math.max(1,Math.ceil(total/LIMIT));
    return <section className="wcm-account-panel wcm-account-saved">
        {loading ? <p role="status">Loading your favourites…</p> : error ? <div role="alert"><p>We couldn't load your saved products.</p><button className="wcm-account-primary" onClick={()=>setRetry(v=>v+1)}>Try again</button></div> : !items.length ? <div className="wcm-account-empty"><Heart size={36} strokeWidth={1.4}/><div><strong>Save a little happiness for later</strong><p>Tap the heart on a product to keep it in your favourites.</p></div><Link className="wcm-account-primary" href="/products">Discover products</Link></div> : <>
            <div className="wcm-account-section-head"><p>{total} saved {total===1?"product":"products"}</p><Link href="/products" className="wcm-account-textlink">Explore more <ArrowUpRight size={15}/></Link></div>
            <div className="wcm-account-saved-grid">{items.map(item=>{const p=item.product;const name=p.publicName || p.productName || "View product";return <Link key={item.favouriteId || p._id} href={`/products/${encodeURIComponent(p._id)}`} className="wcm-account-saved-card"><div><img src={publicImageUrl(p.productImage)||"/no-image-placeholder.png"} alt={name} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith("/no-image-placeholder.png")) e.currentTarget.src="/no-image-placeholder.png";}}/><span><Heart size={17} fill="currentColor"/></span></div><strong>{name}</strong><small>View product <ArrowUpRight size={14}/></small></Link>;})}</div>
            {pages>1 && <div className="wcm-account-pagination"><button aria-label="Previous page" disabled={page===1} onClick={()=>setPage(v=>v-1)}><ChevronLeft size={19}/></button><span>Page {page} of {pages}</span><button aria-label="Next page" disabled={page>=pages} onClick={()=>setPage(v=>v+1)}><ChevronRight size={19}/></button></div>}
        </>}
    </section>;
}
