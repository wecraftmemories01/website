'use client';
import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {ArrowLeft, ArrowRight, ArrowUpRight, Flower2} from 'lucide-react';
import type {Product} from '@/types/product';
import type {HomeCategory, HomepageSettings} from '@/lib/homepage';
import HamperMediaImage from './HamperMediaImage';

export default function HomeCategoryStrip({products, categories=[], overrides=[]}: {products: Product[]; categories?: HomeCategory[]; overrides?: HomepageSettings['categories']}) {
    const rail = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({left:false, right:false});
    const byId = new Map<string, HomeCategory>();
    for (const c of categories) if (c.id && c.name) byId.set(c.id,c);
    for (const p of products) {
        const name = p.categoryPublicName || p.categoryName;
        if (p.categoryId && name && !byId.has(p.categoryId)) byId.set(p.categoryId,{id:p.categoryId,name,image:p.productImage});
    }
    const selected = overrides.flatMap(o => {const c=byId.get(o.id); return c ? [{...c,image:o.image||c.image}] : [];});
    const display = [...selected, ...Array.from(byId.values()).filter(c=>!selected.some(s=>s.id===c.id))];
    useEffect(() => {
        const el=rail.current;
        if (!el) return;
        const update=()=>setEdges({left:el.scrollLeft>2,right:el.scrollLeft+el.clientWidth<el.scrollWidth-2});
        update();
        el.addEventListener('scroll',update,{passive:true});
        const observer=typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
        observer?.observe(el);
        window.addEventListener('resize',update);
        return ()=>{observer?.disconnect();el.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
    }, [display.length]);
    const move=(direction:number)=>{
        const el=rail.current;
        if(el) el.scrollBy({left:direction*el.clientWidth*.85,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    };
    if (!display.length) return null;
    return <section className="home-category-section" aria-labelledby="featured-category-title">
        <div className="home-heading"><div><h2 id="featured-category-title" className="site-section-title">Shop by category</h2><p>Explore flowers, accessories and more.</p></div><div className="home-rail-actions"><Link href="/products" className="boutique-inline-link">View all <ArrowUpRight size={17} aria-hidden="true"/></Link>{(edges.left||edges.right)&&<div className="home-rail-buttons"><button type="button" onClick={()=>move(-1)} disabled={!edges.left} aria-label="Previous categories"><ArrowLeft size={19}/></button><button type="button" onClick={()=>move(1)} disabled={!edges.right} aria-label="More categories"><ArrowRight size={19}/></button></div>}</div></div>
        <div ref={rail} className="home-category-grid" aria-label="Product categories">{display.map(({id,name,image})=><Link key={id} href={`/products?category=${encodeURIComponent(id)}&stock=1`} className="home-category-tile"><span className="home-category-photo">{image?<HamperMediaImage src={image} alt="" sizes="(max-width: 767px) 34vw, 15vw" className="object-contain"/>:<Flower2 size={34} strokeWidth={1.2} aria-hidden="true"/>}</span><span>{name}<ArrowUpRight size={14} aria-hidden="true"/></span></Link>)}</div>
    </section>;
}
