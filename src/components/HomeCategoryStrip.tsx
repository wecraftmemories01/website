"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/product";
import { publicImageUrl } from "@/lib/publicImageUrl";

function CategoryPhoto({image}:{image:string|null}) {
    const [failed,setFailed]=useState(false);
    return <Image src={!image||failed?'/no-image-placeholder.png':image} alt="" fill sizes="126px" className="object-contain p-2" onError={()=>setFailed(true)}/>;
}

/** Only real categories represented in the featured product response. */
export default function HomeCategoryStrip({products}:{products:Product[]}) {
    const categories = new Map<string,{name:string;image:string|null}>();
    for (const p of products) {
        const name = p.categoryPublicName || p.categoryName;
        if (p.categoryId && name && !categories.has(p.categoryId)) {
            categories.set(p.categoryId,{name,image:publicImageUrl(p.productImage)||null});
        }
    }
    if (categories.size < 2) return null;
    return <section className="boutique-category-section" aria-labelledby="featured-category-title">
        <div className="boutique-section-heading"><div><span className="boutique-kicker">FIND SOMETHING YOU LOVE</span><h2 id="featured-category-title" className="site-section-title">Explore featured categories</h2></div><Link href="/products" className="boutique-inline-link">Shop all <ArrowUpRight size={17}/></Link></div>
        <div className="boutique-category-strip">{Array.from(categories.entries()).slice(0,8).map(([id,{name,image}])=><Link key={id} href={`/products?category=${encodeURIComponent(id)}`} className="boutique-category-item"><span className="boutique-category-image"><CategoryPhoto key={image||"placeholder"} image={image}/></span><span>{name}</span></Link>)}</div>
    </section>;
}
