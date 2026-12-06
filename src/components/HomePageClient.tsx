"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import BoutiqueDiscovery from "@/components/BoutiqueDiscovery";
import HomeCategoryStrip from "@/components/HomeCategoryStrip";
import Image from "next/image";
import HeroClient from "@/components/HeroClient";
import HomeProductGrid from "@/components/HomeProductGrid";
import HomeCollections from "@/components/HomeCollections";
import {Credibility,VerifiedReviews,ShoppingHelp,PackagingPreview} from "@/components/StorefrontTrust";
import HomeGallery from "@/components/HomeGallery";
import HomeHamperGrid from "@/components/HomeHamperGrid";
import { fetchCartFromApi } from "@/lib/cart";
import { getStoredAccessToken } from "@/lib/auth";
import type { Hamper } from "@/lib/hampers";
import type { Collection } from "@/lib/collections";
import type { Theme } from "@/components/HomeCollections";
import type { Product } from "@/types/product";

export default function HomePage({initialProducts, initialHampers, initialThemes, initialCollections}: {initialProducts?: Product[]; initialHampers?: Hamper[]; initialThemes?: Theme[]; initialCollections?: Collection[]}) {
    const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
    const [loading, setLoading] = useState(initialProducts === undefined);
    useEffect(() => {
        if (getStoredAccessToken()) void fetchCartFromApi();
        if (initialProducts !== undefined) return;
        const ctrl = new AbortController();
        (async () => {
            try {
                const base = process.env.NEXT_PUBLIC_API_BASE;
                if (!base) return;
                const res = await fetch(`${base}/product/sell/top_products`, {
                    signal: ctrl.signal,
                });
                if (!res.ok) return;
                const data = await res.json();
                if (
                    !ctrl.signal.aborted &&
                    data.ack === "success" &&
                    Array.isArray(data.productData)
                )
                    setProducts(data.productData);
            } catch (err) {
                if (!ctrl.signal.aborted)
                    console.warn("Unable to load featured products", err);
            } finally {
                if (!ctrl.signal.aborted) setLoading(false);
            }
        })();
        return () => ctrl.abort();
    }, [initialProducts]);
    return (
        <div className="boutique-home">
            <HeroClient />
            <div className="boutique-trust" aria-label="Shop with confidence">
                {[
                    {Icon:Heart,title:"Handmade with heart",description:"Thoughtful crochet creations"},
                    {Icon:ShieldCheck,title:"Secure checkout",description:"Payments via Razorpay"},
                    {Icon:PackageCheck,title:"Packed with care",description:"Prepared for your special moments"},
                    {Icon:Truck,title:"Delivery across serviceable PIN codes",description:"Check charges before ordering"},
                ].map(({Icon,title,description})=><div key={title}><Icon size={23} strokeWidth={1.65}/><span><strong>{title}</strong><small>{description}</small></span></div>)}
            </div>
            <HomeCategoryStrip products={products} />
            <section className="boutique-home-section boutique-featured" aria-label="Featured handmade gifts">
                {loading ? <div aria-label="Loading featured products" role="status"><h2 className="site-section-title mb-5">Little things to love</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[0,1,2,3].map(i=><div key={i} className="aspect-[3/4] rounded-2xl bg-[#eefafc] animate-pulse"/>)}</div></div> : products.length > 0 ? <HomeProductGrid products={products}/> : <div className="boutique-empty"><h2 className="site-section-title">Discover the collection</h2><p>Find colourful little keepsakes and thoughtful gifts in our shop.</p><Link href="/products" className="site-button-primary">Browse handmade gifts <ArrowRight size={17}/></Link></div>}
            </section>
            <BoutiqueDiscovery />
            <section className="boutique-home-section" aria-label="Handmade collections"><HomeCollections initialThemes={initialThemes} initialCollections={initialCollections} /></section>
            <section className="boutique-home-section boutique-hamper-edit" aria-label="Shop gift hampers"><HomeHamperGrid initialHampers={initialHampers} /></section>
            <section className="boutique-community" aria-label="Our exhibitions">
                <div className="boutique-community-photo"><Image src="/images/stall_nov_2025/stall-1.jpeg" alt="A customer moment at a We Craft Memories exhibition" fill sizes="(max-width: 767px) 90vw, 42vw" className="object-cover"/><span>Real moments, real memories.</span></div>
                <Credibility />
            </section>
            <section className="boutique-home-section boutique-gallery" aria-label="Exhibition photo gallery"><HomeGallery /></section>
            <section className="boutique-home-section" aria-label="Customer feedback"><VerifiedReviews /></section>
            <section className="boutique-support"><PackagingPreview/><ShoppingHelp/></section>
            <section className="boutique-finale"><div><span className="boutique-kicker">A LITTLE JOY GOES A LONG WAY</span><h2>Make someone’s day.</h2><p>Find something they’ll remember you by.</p></div><Link href="/products" className="site-button-outline">Explore the shop <ArrowUpRight size={19}/></Link></section>
        </div>
    );
}
