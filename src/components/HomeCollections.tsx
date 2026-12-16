'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import type {Collection} from '@/lib/collections';
import HamperMediaImage from './HamperMediaImage';

export type Theme={_id:string;publicName?:string;name?:string;image?:string;href?:string;imageAlt?:string};
const API_BASE=process.env.NEXT_PUBLIC_API_BASE;
export default function HomeCollections({initialThemes,initialCollections=[]}:{initialThemes?:Theme[];initialCollections?:Collection[]}={}){
    const [themes,setThemes]=useState<Theme[]>(initialThemes??[]);
    const [loading,setLoading]=useState(initialThemes===undefined);
    const [expanded,setExpanded]=useState(false);
    useEffect(()=>{
        if(initialThemes!==undefined)return;
        if(!API_BASE){setLoading(false);return;}
        const controller=new AbortController();
        fetch(`${API_BASE}/theme/top_themes`,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Unable to fetch collections');return r.json();}).then(body=>{if(!controller.signal.aborted&&Array.isArray(body?.themeData))setThemes(body.themeData);}).catch(()=>{}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
        return()=>controller.abort();
    },[initialThemes]);
    const promoted=initialCollections.filter(c=>c.featured).map(c=>({_id:`collection:${c.slug}`,name:c.name,publicName:c.name,image:c.image||undefined,imageAlt:c.seo.imageAlt,href:`/collections/${encodeURIComponent(c.slug)}`}));
    const mapped=themes.filter(t=>!initialCollections.some(c=>c.featured&&c.homeThemeId===t._id)).map(t=>{const c=initialCollections.find(c=>c.homeThemeId===t._id);return c?{...t,href:`/collections/${encodeURIComponent(c.slug)}`}:t;});
    const display:Theme[]=[...promoted,...mapped];
    if(!display.length)return loading?<div className="home-v255-collection-loading" aria-label="Loading collections" aria-busy="true"/>:null;
    const withPhoto=display.filter(t=>t.image);
    const withoutPhoto=display.filter(t=>!t.image);
    const visible=withPhoto.slice(0,expanded?8:3);
    const href=(theme:Theme)=>theme.href||`/products?theme=${encodeURIComponent(theme._id)}`;
    const name=(theme:Theme)=>theme.publicName||theme.name||'Collection';
    return <section className="home-v255-collections" aria-labelledby="home-collections-title">
        <div className="home-heading"><div><span className="boutique-kicker">CURATED BY WE CRAFT MEMORIES</span><h2 className="site-section-title" id="home-collections-title">Collections worth exploring.</h2><p>Discover a whole collection of things you love.</p></div><Link href={initialCollections.some(c=>c.listed)?'/collections':'/products'} className="boutique-inline-link">Explore all collections <ArrowRight size={18} aria-hidden="true"/></Link></div>
        {visible.length>0&&<div className="home-v255-collection-grid" data-count={visible.length}>{visible.map(theme=><Link key={theme._id} href={href(theme)} className="home-v255-collection-card"><span className="home-v255-collection-photo"><HamperMediaImage src={theme.image} alt={theme.imageAlt||''} sizes="(max-width:767px) 90vw, 40vw" className="object-contain"/></span><span className="home-v255-collection-caption"><strong>{name(theme)}</strong><ArrowUpRight size={22} aria-hidden="true"/></span></Link>)}</div>}
        {withoutPhoto.length>0&&<div className="home-v255-collection-links">{withoutPhoto.slice(0,expanded?8:4).map(theme=><Link href={href(theme)} key={theme._id}>{name(theme)}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}</div>}
        {(withPhoto.length>3||withoutPhoto.length>4)&&<div className="home-more-products"><button type="button" aria-expanded={expanded} onClick={()=>setExpanded(x=>!x)}>{expanded?'Show fewer collections':'Discover more collections'} <ArrowRight size={16} aria-hidden="true"/></button></div>}
    </section>;
}
