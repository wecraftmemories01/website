'use client';
import Link from 'next/link';
import {ArrowRight,Heart,Gift,HandHeart,MessageCircle,CalendarDays} from 'lucide-react';
import BoutiqueDiscovery,{HomeOccasions} from './BoutiqueDiscovery';
import HomeCategoryStrip from './HomeCategoryStrip';
import HomeProductGrid from './HomeProductGrid';
import HomeCollections from './HomeCollections';
import {Credibility,VerifiedReviews,HomeAssistance} from './StorefrontTrust';
import HomeGallery from './HomeGallery';
import HomeHamperGrid from './HomeHamperGrid';
import HamperMediaImage from './HamperMediaImage';
import type {Hamper} from '@/lib/hampers';
import type {Collection} from '@/lib/collections';
import type {Theme} from './HomeCollections';
import type {Product} from '@/types/product';
import type {JournalSummary} from '@/lib/journal';
import {HomeJournal} from './JournalCards';
import type {PublicStall} from '@/types/stall';
import {formatStallRange} from '@/lib/stalls';
import {defaultHomepage,type HomepageSettings,type HomeCategory} from '@/lib/homepage';
export default function HomePage({settings,initialProducts=[],newest=[],budget=[],categories=[],initialHampers,initialThemes,initialCollections=[],articles=[],upcoming,promotionActive=false}:{settings:HomepageSettings;initialProducts?:Product[];newest?:Product[];budget?:Product[];categories?:HomeCategory[];initialHampers?:Hamper[];initialThemes?:Theme[];initialCollections?:Collection[];articles?:JournalSummary[];upcoming?:PublicStall;promotionActive?:boolean}){
 const promo=settings.promotion;const promoCollection=initialCollections.find(c=>c.slug===promo.collectionSlug);
 const content:Record<string,React.ReactNode>={
  categories:<HomeCategoryStrip products={[...initialProducts,...newest,...budget]} categories={categories} overrides={settings.categories}/>,
  products:<HomeProductGrid products={initialProducts} newest={newest} budget={budget}/>,
  occasions:<HomeOccasions occasions={settings.occasions} collections={initialCollections} categories={categories}/>,
  hampers:<HomeHamperGrid initialHampers={initialHampers} settings={settings}/>,
  budget:<BoutiqueDiscovery/>,
  collections:<HomeCollections initialThemes={initialThemes} initialCollections={initialCollections}/>,
  story:<section className={`home-v256-story${settings.storyImage?' has-story-image':''}`} aria-labelledby="home-story-title">
      {settings.storyImage&&<div className="home-v256-story-image"><HamperMediaImage src={settings.storyImage} alt="Our handmade crochet work" sizes="(max-width:767px) 94vw,40vw" className="object-cover"/></div>}
      <div className="home-v256-story-copy"><span className="boutique-kicker">The We Craft Memories story</span><h2 id="home-story-title" className="site-section-title">{settings.storyTitle}</h2><p>{settings.storyDescription}</p><Link href="/journal" className="boutique-inline-link">Discover our stories <ArrowRight size={17}/></Link></div>
      <div className="home-v256-values" aria-label="What makes our gifts special"><div><HandHeart size={23} aria-hidden="true"/><span><strong>Made by hand</strong><small>Crafted with care and attention to detail</small></span></div><div><Gift size={23} aria-hidden="true"/><span><strong>Thoughtfully giftable</strong><small>For little celebrations and big moments</small></span></div><Link href="/contact"><MessageCircle size={23} aria-hidden="true"/><span><strong>Personal assistance</strong><small>Speak to the people behind the shop</small></span><ArrowRight size={16}/></Link></div>
  </section>,
  reviews:<VerifiedReviews/>,
  exhibitions:<section className="home-v256-exhibitions" aria-labelledby="home-exhibitions-title">
      <div className="home-v256-exhibition-header"><Credibility/></div>
      {upcoming&&<Link className="home-v256-next-event" href={`/stalls/${encodeURIComponent(upcoming.slug||upcoming.id)}`}><CalendarDays size={24} aria-hidden="true"/><div><span>{upcoming.status==='ongoing'?'Happening today':'Coming up next'}</span><strong>{upcoming.name}</strong><small>{formatStallRange(upcoming)} · {upcoming.locationName}</small></div><span className="home-v256-event-action">Event details <ArrowRight size={18}/></span></Link>}
      <div className="home-v256-exhibition-gallery"><HomeGallery compact/></div>
  </section>,
  journal:<HomeJournal articles={articles}/>,
  assistance:<HomeAssistance title={settings.assistanceTitle===defaultHomepage.assistanceTitle?"Let’s find a gift they’ll remember.":settings.assistanceTitle} description={settings.assistanceDescription===defaultHomepage.assistanceDescription?"Tell us who you’re shopping for and your budget. We’ll help you explore the collection, curated hampers or bulk and return gifts.":settings.assistanceDescription}/>
 };
 return <>{promotionActive&&promoCollection&&<section className="home-promotion"><div className="home-promotion-art">{promo.image||promoCollection.image?<HamperMediaImage src={promo.image||promoCollection.image} alt="" sizes="(max-width:767px) 94vw,40vw" className="object-cover"/>:<Heart size={50} strokeWidth={1.2}/>}</div><div className="home-editorial-copy"><span className="boutique-kicker">Seasonal collection</span><h2 className="site-section-title">{promo.title}</h2><p>{promo.description}</p><Link href={`/collections/${encodeURIComponent(promoCollection.slug)}`} className="site-button-primary">Shop the collection <ArrowRight size={17}/></Link></div></section>}{settings.sections.filter(s=>s.enabled).map(s=><div key={s.id} className={`home-content-section home-section-${s.id}`}>{content[s.id]}</div>)}</>;
}
