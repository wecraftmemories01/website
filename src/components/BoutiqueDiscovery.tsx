import Link from 'next/link';
import {ArrowRight,ArrowUpRight} from 'lucide-react';
import type {Collection} from '@/lib/collections';
import type {HomepageSettings,HomeCategory} from '@/lib/homepage';
import HamperMediaImage from './HamperMediaImage';

const budgets=[{price:'₹199',href:'/products?max=199&stock=1'},{price:'₹499',href:'/products?max=499&stock=1'},{price:'₹999',href:'/products?max=999&stock=1'},{price:'₹1,499',href:'/products?max=1499&stock=1'}];
export function HomeOccasions({occasions,collections,categories=[]}:{occasions:HomepageSettings['occasions'];collections:Collection[];categories?:HomeCategory[]}){
    if(!occasions.length)return null;
    const options=occasions.map(o=>{
        const term=o.query.trim().toLowerCase();
        const collection=collections.find(c=>c.slug===o.collectionSlug)||collections.find(c=>term&&c.count>0&&c.name.toLowerCase().includes(term));
        return {...o,collection,href:collection?`/collections/${encodeURIComponent(collection.slug)}`:`/products?q=${encodeURIComponent(o.query)}&stock=1`,photo:o.image||collection?.image};
    });
    const featured=options.find(o=>o.photo);
    const category=categories.find(c=>c.image&&/gift|basket|hamper/i.test(c.name))||categories.find(c=>c.image&&/flower|bouquet/i.test(c.name))||categories.find(c=>c.image);
    const image=featured?.photo||category?.image;
    return <section className={`home-v255-occasion ${image?'has-image':''}`} aria-labelledby="home-occasion-title">
        <div className="home-v255-occasion-intro">
            <span className="boutique-kicker">THE GIFT GUIDE</span>
            <h2 className="site-section-title" id="home-occasion-title">Make their day.</h2>
            <p>Birthdays, milestones or just because. Find a handmade gift for the moments that matter.</p>
            {image&&<div className="home-v255-occasion-photo"><HamperMediaImage src={image} alt={featured?.title||category?.name||'Handmade crochet gift'} sizes="(max-width:767px) 92vw, 35vw" className="object-contain"/></div>}
        </div>
        <div className="home-v255-occasion-options">
            <h3>Shop by occasion</h3>
            {options.map((o,i)=><Link key={`${o.title}-${i}`} href={o.href} className="home-v255-occasion-link">
                {o.photo&&<span className="home-v255-occasion-thumb"><HamperMediaImage src={o.photo} alt="" sizes="72px" className="object-contain"/></span>}
                <span><strong>{o.title}</strong><small>{o.collection?'Explore the collection':'Browse matching gifts'}</small></span><ArrowRight size={21} aria-hidden="true"/>
            </Link>)}
            <Link href="/products?stock=1" className="boutique-inline-link">See all handmade gifts <ArrowUpRight size={17} aria-hidden="true"/></Link>
        </div>
    </section>;
}
export default function BoutiqueDiscovery(){return <section className="home-v255-budget" aria-labelledby="home-budget-title"><div><h2 id="home-budget-title" className="site-section-title">Thoughtful gifts, any budget.</h2><p>Shop by the amount you want to spend.</p></div><div className="home-v255-budget-links">{budgets.map(b=><Link href={b.href} key={b.href}>Under {b.price}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}</div></section>}
