'use client';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowRight, ChevronDown, ChevronUp} from 'lucide-react';
import ProductCardClient from './ProductCardClient';
import type {Product} from '@/types/product';
import {eligibleHomeProducts} from '@/lib/homepage';
const tabs=[{id:'popular',label:'Handpicked',href:'/products?stock=1'},{id:'new',label:'New arrivals',href:'/products?stock=1'},{id:'budget',label:'Under ₹499',href:'/products?max=499&stock=1'}] as const;
export default function HomeProductGrid({products,newest=[],budget=[]}:{products:Product[];newest?:Product[];budget?:Product[]}){
    const [tab,setTab]=useState<typeof tabs[number]['id']>('popular');
    const [expanded,setExpanded]=useState(false);
    const items={popular:eligibleHomeProducts(products),new:eligibleHomeProducts(newest),budget:eligibleHomeProducts(budget,499)};
    const visibleTabs=tabs.filter(t=>items[t.id].length>0);
    const active=visibleTabs.find(t=>t.id===tab)||visibleTabs[0];
    if(!active)return <div className="home-heading"><div><h2 className="site-section-title">Discover the collection</h2><p>Find something beautiful in our shop.</p></div><Link href="/products" className="boutique-inline-link">Browse gifts <ArrowRight size={17}/></Link></div>;
    const available=items[active.id];
    return <section id="products" aria-labelledby="home-products-title">
        <div className="home-heading"><div><span className="boutique-kicker">READY TO SHOP</span><h2 id="home-products-title" className="site-section-title">Handmade favourites</h2><p>Find a gift they’ll love, or a little something for yourself.</p></div><Link href={active.href} className="boutique-inline-link">View all gifts <ArrowRight size={17}/></Link></div>
        <div className="home-product-tabs" role="group" aria-label="Product selection">{visibleTabs.map(t=><button key={t.id} type="button" aria-pressed={active.id===t.id} onClick={()=>{setTab(t.id);setExpanded(false);}}>{t.label}</button>)}</div>
        <div id="home-product-results" className="home-product-grid">{available.slice(0,expanded?8:4).map(p=><div key={p._id} className="min-w-0 h-full"><ProductCardClient product={p}/></div>)}</div>
        {available.length>4&&<div className="home-more-products"><button type="button" aria-expanded={expanded} aria-controls="home-product-results" onClick={()=>setExpanded(v=>!v)}>{expanded?'Show fewer gifts':'Show more gifts'}{expanded?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button></div>}
    </section>;
}
