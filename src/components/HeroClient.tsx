'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play} from 'lucide-react';
import defaults from '@/lib/homepageDefaults.json';
import type {HomepageSettings, HomeCategory} from '@/lib/homepage';
import HamperMediaImage from './HamperMediaImage';
import type {Product} from '@/types/product';

const defaultHomepage: HomepageSettings = defaults;
const ROTATION_MS = 5000;
const MAX_SLIDES = 8;
const categoryHref = (id:string) => `/products?category=${encodeURIComponent(id)}&stock=1`;
type Slide = {id:string;name:string;image:string;href:string};

function HeroPhotoCarousel({slides, mobileOverride}: {slides:Slide[];mobileOverride:boolean}) {
    const [index,setIndex] = useState(0);
    const [playing,setPlaying] = useState(true);
    const [hovered,setHovered] = useState(false);
    const [pageVisible,setPageVisible] = useState(true);
    const [mobileHidden,setMobileHidden] = useState(false);
    const count = slides.length;
    const current = count ? index % count : 0;
    const main = slides[current];
    const next = count > 1 ? (current+1)%count : -1;
    const rotating = count>1 && playing && !hovered && pageVisible && !mobileHidden;

    // A reduced-motion preference stops automatic rotation; a visitor can still browse manually.
    useEffect(()=>{
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mobile = window.matchMedia('(max-width: 767px)');
        const syncMotion = ()=>{if(motion.matches)setPlaying(false);};
        const syncMobile = ()=>setMobileHidden(mobileOverride && mobile.matches);
        const syncVisibility = ()=>setPageVisible(!document.hidden);
        syncMotion();syncMobile();syncVisibility();
        motion.addEventListener('change',syncMotion);
        mobile.addEventListener('change',syncMobile);
        document.addEventListener('visibilitychange',syncVisibility);
        return ()=>{motion.removeEventListener('change',syncMotion);mobile.removeEventListener('change',syncMobile);document.removeEventListener('visibilitychange',syncVisibility);};
    },[mobileOverride]);
    useEffect(()=>{
        if(!rotating)return;
        // A fresh delay after each manual or automatic change, with cleanup on pause/unmount.
        const timer=window.setTimeout(()=>setIndex(i=>(i+1)%count),ROTATION_MS);
        return ()=>window.clearTimeout(timer);
    },[rotating,current,count]);

    function goTo(position:number) {
        setPlaying(false);
        setIndex((position+count)%count);
    }
    if(!main)return <div className="home-v257-custom"><Link href="/stalls" aria-label="See us at our exhibitions"><Image src="/images/stall_nov_2025/stall-3.jpeg" alt="A visitor holding our crochet creations at an exhibition" fill priority sizes="(max-width:767px) 94vw, 56vw" className="object-cover home-hero-exhibition"/><span className="home-v257-fallback-caption">See us at our exhibitions <ArrowUpRight size={18} aria-hidden="true"/></span></Link></div>;
    return <div className="home-v257-carousel home-v263-carousel" role="region" aria-roledescription="carousel" aria-label="Handmade gifts showcase"
        onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
        onFocusCapture={e=>{if(!(e.target as HTMLElement).closest('[data-rotation-control]'))setPlaying(false);}}>
        <Link href={main.href} className="home-v257-slide-link home-v263-photo-link" aria-label={`Explore ${main.name}`}>
            <div className="home-v257-stage">
                {slides.map((slide,i)=>(i===current||i===next)&&<div key={slide.id} className={`home-v257-frame${i===current?' is-active':''}`} aria-hidden={i!==current}>
                    <div className="home-v261-photo"><HamperMediaImage src={slide.image} alt={i===current?slide.name:''} sizes="(max-width:767px) 94vw, (max-width:1023px) 46vw, 36vw" className="object-contain" priority={i===0}/></div>
                </div>)}
            </div>
        </Link>
        <div className="home-v263-details">
            <div className="home-v263-product">
                <span className="home-v263-eyebrow">{main.href.startsWith('/products/')?'Featured handmade pick':'Discover the collection'}</span>
                <Link href={main.href} className="home-v257-caption home-v263-caption"><strong>{main.name}</strong><span className="home-v261-caption-action"><span>{main.href.startsWith('/products/')?'View product':'Explore collection'}</span><ArrowUpRight size={17} aria-hidden="true"/></span></Link>
            </div>
            {count>1&&<div className="home-v263-browse">
                <span className="home-v263-browse-label">Explore more <span>{current+1} of {count}</span></span>
                <div className="home-v257-dots home-v263-thumbs" role="group" aria-label="Choose a banner image">
                    {slides.map((slide,i)=><button key={slide.id} type="button" aria-label={`Show image ${i+1}: ${slide.name}`} aria-current={i===current?'true':undefined} title={slide.name} onClick={()=>goTo(i)}><span className="home-v263-thumb-photo"><HamperMediaImage src={slide.image} alt="" sizes="80px" className="object-contain" iconSize={22}/></span></button>)}
                </div>
            </div>}
            {count>1&&<div className="home-v257-controls home-v263-navigation">
                <button type="button" className="home-v257-arrow home-v261-prev" aria-label="Previous banner image" onClick={()=>goTo(current-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
                <button type="button" className="home-v257-arrow home-v261-next" aria-label="Next banner image" onClick={()=>goTo(current+1)}><ChevronRight size={20} aria-hidden="true"/></button>
                <span className="home-v257-count" aria-live={rotating?'off':'polite'} aria-atomic="true">{current+1} / {count}</span>
                <button type="button" className="home-v257-rotation" data-rotation-control aria-label={playing?'Pause automatic image rotation':'Start automatic image rotation'} onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={17} aria-hidden="true"/>:<Play size={17} aria-hidden="true"/>}</button>
            </div>}
        </div>
    </div>;
}

export default function HeroClient({settings=defaultHomepage, photos=[], bannerProducts=[]}: {settings?: HomepageSettings; photos?: HomeCategory[];bannerProducts?:Product[]}) {
    const curated:Slide[]=bannerProducts.flatMap(p=>p._id&&p.productImage?[{id:p._id,name:p.productName,image:p.productImage,href:`/products/${encodeURIComponent(p.seoSlug||p._id)}`}]:[]);
    const categories:Slide[]=photos.flatMap(c=>c.image?[{id:c.id,name:c.name,image:c.image,href:categoryHref(c.id)}]:[]);
    const first=categories.find(c=>/flower|bouquet|floral/i.test(c.name));
    const ordered=curated.length?curated:first?[first,...categories.filter(c=>c.id!==first.id)]:categories;
    const seen=new Set<string>();
    const slides=(curated.length?ordered:ordered.filter(c=>{if(seen.has(c.image))return false;seen.add(c.image);return true;})).slice(0,MAX_SLIDES);
    const defaultTitle=settings.heroTitle===defaultHomepage.heroTitle;
    return <section className="boutique-hero home-v255-hero home-v261-hero" aria-labelledby="boutique-hero-title">
        <div className="boutique-hero-copy">
            <span className="boutique-kicker">{settings.heroKicker===defaultHomepage.heroKicker?'HANDMADE CROCHET · THOUGHTFUL GIFTING':settings.heroKicker}</span>
            <h1 id="boutique-hero-title">{defaultTitle ? <>Gifts that mean <em>a little more.</em></> : settings.heroTitle}</h1>
            <p>{settings.heroDescription===defaultHomepage.heroDescription?'Discover crochet flowers, charming accessories and beautifully curated gift hampers — handmade for the people you love.':settings.heroDescription}</p>
            <div className="boutique-hero-actions">
                <Link href="/products?stock=1" className="site-button-primary">{settings.heroButton===defaultHomepage.heroButton?'Shop handmade gifts':settings.heroButton}<ArrowRight size={19} aria-hidden="true"/></Link>
                <Link href="/hampers" className="boutique-inline-link">Explore hampers <ArrowUpRight size={17} aria-hidden="true"/></Link>
            </div>
            <p className="home-hero-footnote"><Link href="/stalls">Meet the real people behind our shop <ArrowUpRight size={13} aria-hidden="true"/></Link></p>
        </div>
        <div className="boutique-hero-art home-v255-hero-media home-v257-media">
            <div className={`home-v257-desktop-media${settings.mobileHeroImage?' has-mobile-override':''}`}>
                {settings.heroImage?<div className="home-v257-custom"><HamperMediaImage src={settings.heroImage} alt="Handmade crochet creations from We Craft Memories" sizes="(max-width:767px) 94vw, 56vw" className="object-cover" priority/></div>:<HeroPhotoCarousel key={slides.map(s=>s.id).join(',')} slides={slides} mobileOverride={Boolean(settings.mobileHeroImage)}/>}
            </div>
            {settings.mobileHeroImage&&<div className="home-v257-custom home-v257-mobile-media"><HamperMediaImage src={settings.mobileHeroImage} alt="Handmade crochet creations from We Craft Memories" sizes="94vw" className="object-cover" priority/></div>}
        </div>
    </section>;
}
