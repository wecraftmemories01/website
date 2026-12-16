'use client';
import {useEffect,useState,useId,useRef} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import {ShieldCheck,Heart,PackageCheck,MessageCircle,Truck,ArrowRight,Star,ArrowUpRight,Mail,Phone} from 'lucide-react';
import {storefrontBase,trackStep} from '@/lib/storefront';
import {RECENT_PRODUCTS_KEY, makeRecentProduct, readRecentProducts, recordRecentProduct, repairRecentProduct, recentImageCandidates, recentProductFromDetails, type RecentProduct} from '@/lib/recentlyViewed';
type Info={exhibitions:number;stallUnits:number;whatsapp:string;supportEmail:string;supportPhone:string;packagingImage?:string};
type Review={_id:string;productId:string;source:'stall'|'order';name:string;rating:number;text:string;submittedAt:string;photo?:string;productName?:string;productSlug?:string};
let infoPromise:Promise<Info|null>|undefined;
function useInfo(){const [info,setInfo]=useState<Info|null>(null);useEffect(()=>{let active=true;infoPromise??=fetch(`${storefrontBase}/info`).then(async r=>r.ok?await r.json():null).catch(()=>null);void infoPromise.then(i=>{if(active)setInfo(i);if(!i)infoPromise=undefined;});return()=>{active=false;};},[]);return info;}
export function StorefrontVisit(){const pathname=usePathname();useEffect(()=>{const refresh=()=>trackStep('visit');refresh();window.addEventListener('wcmCookieChoices',refresh);return()=>window.removeEventListener('wcmCookieChoices',refresh);},[pathname]);return null;}
export function TrustStrip(){return <div className="boutique-detail-trust grid grid-cols-2 md:grid-cols-4 gap-3 rounded-xl border p-4">{[{Icon:Heart,title:'Handmade with care'},{Icon:ShieldCheck,title:'Razorpay checkout'},{Icon:PackageCheck,title:'Carefully packed'},{Icon:Truck,title:'Delivery check'}].map(({Icon,title})=><div key={title} className="flex items-center gap-2 text-xs font-semibold text-[#065975]"><Icon size={21} className="shrink-0"/>{title}</div>)}</div>;}
export function ShoppingHelp({productName,productUrl}:{productName?:string;productUrl?:string}){const info=useInfo();const message=productName?`Hi WeCraftMemories! I have a question about ${productName}. ${productUrl||''}`:'Hi WeCraftMemories! I would love some help choosing a handmade gift.';return <div className="rounded-xl border border-[#cfe4df] p-3 space-y-2 bg-[#f6fbf9]"><p className="text-sm font-semibold text-[#173b4a]">Need help before ordering?</p>{info?.whatsapp?<a className="inline-flex gap-2 items-center text-sm font-bold text-emerald-800" href={`https://wa.me/${info.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={()=>trackStep('whatsapp_click')}><MessageCircle size={18}/> Chat on WhatsApp</a>:<Link href="/contact" className="inline-flex gap-2 items-center text-sm font-bold text-[#065975]"><MessageCircle size={18}/> Contact our team</Link>}{info?.supportEmail&&<p className="text-xs text-slate-600 break-all">Email: {info.supportEmail}</p>}{info?.supportPhone&&<p className="text-xs text-slate-600">Contact: {info.supportPhone}</p>}<div className="flex flex-wrap gap-x-3 text-xs underline text-[#065975]"><Link href="/shipping">Shipping</Link><Link href="/returns">Returns & refunds</Link></div></div>;}
export function PackagingPreview(){const info=useInfo();return info?.packagingImage?<section className="site-card p-5 space-y-3"><h2 className="font-bold text-[#065975]">Packed with care</h2><img src={info.packagingImage} alt="WeCraftMemories gift packaging example" loading="lazy" className="max-h-72 w-full object-contain rounded-xl"/><p className="text-xs text-slate-600">Example of our actual packaging. Packaging may vary by item and order.</p></section>:null;}
// Opening balance supplied by the business: historical stall units not in the digital ledger.
const HISTORICAL_STALL_UNITS = 2500;
function exhibitionUnits(info:Info|null){return info&&typeof info.stallUnits==='number'&&Number.isFinite(info.stallUnits)&&info.stallUnits>=0?HISTORICAL_STALL_UNITS+Math.floor(info.stallUnits):null;}
export function Credibility(){const info=useInfo();const units=exhibitionUnits(info);return <div className="home-v256-credibility"><div className="home-v256-exhibition-intro"><span className="boutique-kicker">Meet us in person</span><h2 id="home-exhibitions-title" className="site-section-title">From our stalls to your home.</h2><p>Explore our handmade creations in person and meet the people behind We Craft Memories.</p><Link href="/stalls" className="boutique-inline-link">Explore our exhibitions <ArrowRight size={17}/></Link></div>{info&&(info.exhibitions>0||units!==null)&&<div className="home-v256-exhibition-stats">{info.exhibitions>0&&<div><strong>{info.exhibitions.toLocaleString('en-IN')}</strong><small>Completed exhibitions</small></div>}{units!==null&&<div><strong>{units.toLocaleString('en-IN')}</strong><small>Items sold at exhibitions</small></div>}</div>}</div>;}
// The homepage summary and expanded reviews use the same verified public feed.
let homeReviewRequest:Promise<Review[]>|undefined;
let homeReviewExpiry=0;
function getHomeReviews(){
    if(!homeReviewRequest||Date.now()>=homeReviewExpiry){
        homeReviewExpiry=Date.now()+60000;
        homeReviewRequest=fetch(`${storefrontBase}/reviews`,{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(async r=>{if(!r.ok)throw Error('Reviews unavailable');const data=await r.json();if(!Array.isArray(data.reviews))throw Error('Invalid reviews response');return data.reviews.filter((r:Review)=>r&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);}).catch(e=>{homeReviewRequest=undefined;throw e;});
    }
    return homeReviewRequest;
}
export function HomeConfidence({showReviews=true}:{showReviews?:boolean}){
    const info=useInfo();
    const [reviews,setReviews]=useState<Review[]>([]);
    useEffect(()=>{if(!showReviews)return;let active=true;getHomeReviews().then(r=>{if(active)setReviews(r);}).catch(()=>{});return()=>{active=false;};},[showReviews]);
    const units=exhibitionUnits(info);
    const average=showReviews&&reviews.length?(reviews.reduce((n,r)=>n+r.rating,0)/reviews.length).toFixed(1):null;
    return <section className="home-v255-confidence" aria-label="Why shop with We Craft Memories">
        <Link href="/stalls" className="home-v255-proof">
            <span className="home-v255-proof-photo"><Image src="/images/stall_nov_2025/stall-1.jpeg" alt="" fill sizes="64px" className="object-cover"/></span>
            <span><strong>{units!==null?`${units.toLocaleString('en-IN')} items sold at exhibitions`:'Meet us at our exhibitions'}</strong><small>{info&&info.exhibitions>0?`${info.exhibitions.toLocaleString('en-IN')} completed exhibitions · See our stalls`:'Real people, real handmade creations'}</small></span><ArrowUpRight size={17} aria-hidden="true"/>
        </Link>
        {average?<a href="#home-customer-reviews" className="home-v255-proof home-v255-rating"><Star size={24} fill="currentColor" aria-hidden="true"/><span><strong>{average}/5 from verified purchases</strong><small>{reviews.length} recent {reviews.length===1?'review':'reviews'} · Read feedback</small></span><ArrowUpRight size={17} aria-hidden="true"/></a>:<div className="home-v255-proof"><Heart size={25} aria-hidden="true"/><span><strong>Handmade with care</strong><small>Thoughtfully crafted crochet gifts</small></span></div>}
        <div className="home-v255-proof"><ShieldCheck size={25} aria-hidden="true"/><span><strong>Checkout via Razorpay</strong><small><Link href="/shipping">Shipping</Link> <span aria-hidden="true">·</span> <Link href="/returns">Returns & refunds</Link></small></span></div>
        <div className="home-v255-proof"><MessageCircle size={25} aria-hidden="true"/><span><strong>Real people, here to help</strong><small><Link href="/contact">Contact us</Link> <span aria-hidden="true">·</span> <Link href="/track-order">Track an order</Link></small></span></div>
    </section>;
}
export function HomeAssistance({title,description}:{title:string;description:string}){
    const info=useInfo();
    const [failedPackaging,setFailedPackaging]=useState<string|null>(null);
    const packaging=info?.packagingImage&&info.packagingImage!==failedPackaging?info.packagingImage:null;
    const message='Hi WeCraftMemories! I would love some help choosing a handmade gift. My occasion is: '; 
    const whatsapp=info?.whatsapp?`https://wa.me/${info.whatsapp}?text=${encodeURIComponent(message)}`:null;
    return <section className="home-v255-assistance" aria-labelledby="home-assistance-title">
        <div className="home-v255-assistance-photo">{packaging?<img src={packaging} onError={()=>setFailedPackaging(packaging)} alt="An example of our actual gift packaging" loading="lazy"/>:<Image src="/images/stall_nov_2025/stall-4.jpeg" alt="Visitors with handmade crochet gifts at our exhibition" fill sizes="(max-width:767px) 92vw, 35vw" className="object-cover"/>}<span>{packaging?'Our actual gift packaging · May vary by order':'A little moment from our exhibitions'}</span></div>
        <div className="home-v255-assistance-copy"><span className="boutique-kicker">PERSONAL GIFTING HELP</span><h2 className="site-section-title" id="home-assistance-title">{title}</h2><p>{description}</p><div className="home-v255-assistance-actions">{whatsapp?<a href={whatsapp} target="_blank" rel="noopener noreferrer" className="site-button-primary" onClick={()=>trackStep('whatsapp_click')}><MessageCircle size={19} aria-hidden="true"/> Chat on WhatsApp <ArrowUpRight size={17} aria-hidden="true"/></a>:<Link href="/contact" className="site-button-primary"><MessageCircle size={19} aria-hidden="true"/> Talk to our team <ArrowRight size={17} aria-hidden="true"/></Link>}{whatsapp&&<Link href="/contact" className="boutique-inline-link">Other contact options <ArrowRight size={16}/></Link>}</div>
        {(info?.supportEmail||info?.supportPhone)&&<div className="home-v255-contact-details">{info.supportEmail&&<a href={`mailto:${info.supportEmail}`}><Mail size={16} aria-hidden="true"/>{info.supportEmail}</a>}{info.supportPhone&&<a href={`tel:${String(info.supportPhone).replace(/[^+\d]/g,'')}`}><Phone size={16} aria-hidden="true"/>{info.supportPhone}</a>}</div>}
        <div className="home-v255-service-links"><Link href="/shipping"><Truck size={20} aria-hidden="true"/><span><strong>Delivery information</strong><small>Check serviceability and charges</small></span><ArrowUpRight size={15} aria-hidden="true"/></Link><Link href="/returns"><PackageCheck size={20} aria-hidden="true"/><span><strong>Returns & refunds</strong><small>Read our policy before ordering</small></span><ArrowUpRight size={15} aria-hidden="true"/></Link></div></div>
    </section>;
}
export function GiftDiscovery(){return <section className="site-card p-5 sm:p-7 space-y-4"><h2 className="site-section-title">Find a thoughtful gift</h2><p className="text-sm text-slate-600">Browse within your budget or discover curated hampers.</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[{label:'Under ₹199',href:'/products?max=199'},{label:'Under ₹499',href:'/products?max=499'},{label:'Under ₹999',href:'/products?max=999'},{label:'Gift hampers',href:'/hampers'}].map(i=><Link key={i.href} href={i.href} className="rounded-xl border border-[#d8ebef] bg-[#f6fbfb] px-3 py-4 text-center font-semibold text-[#065975] hover:border-[#065975]">{i.label}</Link>)}</div><div className="border-t pt-4"><h3 className="font-semibold text-[#065975] text-sm">Looking for an occasion?</h3><div className="flex flex-wrap gap-2 mt-2">{['Birthday','Anniversary','Return gift','Thank you'].map(term=><Link key={term} href={`/products?q=${encodeURIComponent(term)}`} className="rounded-full border px-3 py-2 text-sm text-[#065975]">Search {term.toLowerCase()} gifts</Link>)}</div><p className="text-xs text-slate-500 mt-2">Results use our product names and tags.</p></div></section>;}
export function VerifiedReviews({productId}:{productId?:string}) {
    const [reviews,setReviews]=useState<Review[]|null>(null);
    const [failed,setFailed]=useState(false);
    const [homeLimit,setHomeLimit]=useState(3);
    const [attempt,setAttempt]=useState(0);
    useEffect(()=>{const ctrl=new AbortController();setReviews(null);setFailed(false);if(!productId){getHomeReviews().then(r=>{if(!ctrl.signal.aborted)setReviews(r);}).catch(()=>{if(!ctrl.signal.aborted)setFailed(true);});return()=>ctrl.abort();}fetch(`${storefrontBase}/reviews${productId?`?productId=${encodeURIComponent(productId)}`:''}`,{signal:ctrl.signal}).then(async r=>{if(!r.ok)throw new Error();const data=await r.json();if(!ctrl.signal.aborted)setReviews(Array.isArray(data.reviews)?data.reviews:[]);}).catch(()=>{if(!ctrl.signal.aborted)setFailed(true);});return()=>ctrl.abort();},[productId,attempt]);
    // Keep feedback discoverable even while loading, empty or temporarily unavailable.
    const average=reviews?.length?(reviews.reduce((n,r)=>n+r.rating,0)/reviews.length).toFixed(1):null;
    return <section className="boutique-reviews wcm-review-section" id={productId?'product-reviews':'home-customer-reviews'}>
        <div className="wcm-review-heading"><div><span className="boutique-kicker">REAL PURCHASES, REAL FEEDBACK</span><h2 className="site-section-title">{productId?'Customer reviews':'What our customers say'}</h2><p>Feedback from confirmed purchases, including our exhibitions.</p></div>{average&&<div className="wcm-review-average"><strong>{average}<small> / 5</small></strong><span><Star size={16} fill="currentColor"/> {reviews?.length} recent {reviews?.length===1?'review':'reviews'}</span></div>}</div>
        {failed?<div className="wcm-review-empty" role="status">Reviews are temporarily unavailable. <button type="button" className="home-v256-review-retry" onClick={()=>setAttempt(n=>n+1)}>Try again</button></div>:reviews===null?<p className="wcm-review-empty" role="status">Loading reviews…</p>:reviews.length===0?<p className="wcm-review-empty">No published reviews yet. Bought from us before? <Link href="/contact">Request a review link.</Link></p>:<div className="wcm-review-grid">{(productId?reviews:reviews.slice(0,homeLimit)).map(r=><article key={r._id}><div className="wcm-review-stars" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div><p className="wcm-review-text">{r.text}</p>{r.photo&&<img src={r.photo} alt="Customer purchase photo" loading="lazy" className="wcm-review-photo"/>}{!productId&&r.productName&&<Link href={`/products/${encodeURIComponent(r.productSlug||r.productId)}`} className="wcm-review-product">{r.productName}</Link>}<div className="wcm-review-author"><strong>{r.name}</strong><small>✓ Verified {r.source==='stall'?'exhibition purchase':'order purchase'}</small></div></article>)}</div>}
        {!productId&&reviews&&reviews.length>homeLimit&&<div className="home-more-products"><button type="button" onClick={()=>setHomeLimit(n=>n+3)}>More customer reviews <ArrowRight size={16}/></button></div>}
    </section>;
}
export type QuoteItem={productId:string;quantity:number};
export function DeliveryQuote({items}:{items:QuoteItem[]}){const [pin,setPin]=useState(''),[result,setResult]=useState(''),[busy,setBusy]=useState(false);const fieldId=useId();const signature=JSON.stringify(items);const signatureRef=useRef(signature);signatureRef.current=signature;useEffect(()=>{setResult('');},[signature,pin]);useEffect(()=>{try{setPin(localStorage.getItem('deliveryPincode')||'');}catch{}},[]);async function check(){const requestedPin=pin;const requestedItems=signature;setBusy(true);setResult('');try{const base=(process.env.NEXT_PUBLIC_API_BASE||'').replace(/\/+$/,'');const svc=await fetch(`${base}/logistic_partner/get_pincode_serviceability/${requestedPin}`);const s=await svc.json();if(!svc.ok||s.ack!=='success')throw new Error();if(s.data?.prepaid!==true){if(signatureRef.current===requestedItems)setResult('Prepaid delivery is not confirmed for this PIN. Please contact us.');return;}const response=await fetch(`${base}/logistic_partner/get_delivery_charge_for_guest/${requestedPin}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items})});const data=await response.json();const charge=data.data?.totalCharge;if(!response.ok||data.ack!=='success'||typeof charge!=='number'||!Number.isFinite(charge)||charge<0)throw new Error();if(signatureRef.current===requestedItems)setResult(`Estimated delivery charge: ₹${charge.toLocaleString('en-IN')} for these items to ${requestedPin}. Final charge and any available shipping discounts are confirmed at checkout.`);}catch{if(signatureRef.current===requestedItems)setResult('Unable to calculate delivery right now. Please retry or contact us.');}finally{setBusy(false);}}return <div className="rounded-xl border border-[#d8ebef] p-3 space-y-2" key={signature}><label className="block text-sm font-semibold text-[#173b4a]" htmlFor={fieldId}>Check delivery charges</label><div className="flex gap-2"><input id={fieldId} aria-label="Six digit delivery PIN code" value={pin} disabled={busy} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" maxLength={6} placeholder="6-digit PIN code" className="min-w-0 w-full border rounded-lg px-3 py-2 text-sm"/><button type="button" onClick={check} disabled={busy||!(/^[1-9]\d{5}$/.test(pin))||!items.length} className="site-button-primary !px-4 disabled:opacity-50">{busy?'Checking…':'Check'}</button></div><p className="text-xs text-slate-600" role="status">{result||'Check shipping before you place an order.'}</p></div>;}
const RECENT_PLACEHOLDER = '/no-image-placeholder.png';

function RecentProductCard({product}: {product: RecentProduct}) {
    const [resolved, setResolved] = useState(product);
    const [failedImages, setFailedImages] = useState<string[]>([]);
    const [refreshed, setRefreshed] = useState(false);
    const source = recentImageCandidates(resolved.image, resolved.images).find(url => !failedImages.includes(url));
    const needsRefresh = !source && !refreshed;
    const productId = product.id;

    useEffect(() => {
        // Only repair missing or failed images. Healthy history cards need no API request.
        if (!needsRefresh) return;
        const controller = new AbortController();
        let active = true;
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        const base = (process.env.NEXT_PUBLIC_API_BASE || '/v1').replace(/\/+$/, '');
        void (async () => {
            try {
                const response = await fetch(`${base}/product/sell/${encodeURIComponent(productId)}`, {
                    signal: controller.signal, cache: 'no-store', credentials: 'omit',
                });
                if (!response.ok) return;
                const payload = await response.json();
                const fresh = payload?.ack === 'success' ? recentProductFromDetails(productId, payload.productData) : null;
                if (!active || controller.signal.aborted || !fresh) return;
                setResolved(fresh);
                try {
                    const history = readRecentProducts(localStorage.getItem(RECENT_PRODUCTS_KEY));
                    localStorage.setItem(RECENT_PRODUCTS_KEY, JSON.stringify(repairRecentProduct(history, fresh)));
                } catch { /* storage can be unavailable; keep rendering the refreshed card */ }
            } catch { /* keep the card usable when the public API is unavailable */ }
            finally {
                window.clearTimeout(timeout);
                if (active) setRefreshed(true);
            }
        })();
        return () => { active = false; window.clearTimeout(timeout); controller.abort(); };
    }, [needsRefresh, productId]);

    return <Link href={`/products/${encodeURIComponent(resolved.slug)}`} className="group overflow-hidden rounded-xl border border-[#eee5dc] bg-white text-sm text-[#065975] font-semibold">
        <span className="relative block aspect-square overflow-hidden bg-[#f6f1ea]">
            {/* Match the working product cards: fetch API uploads via Next's same-origin
                optimizer, not a direct cross-origin browser request blocked by Helmet. */}
            <Image key={source || RECENT_PLACEHOLDER} src={source || RECENT_PLACEHOLDER} alt={resolved.name} fill sizes="(max-width: 767px) 48vw, 20vw" loading="lazy" className="object-contain" onError={() => {
                if (source) setFailedImages(previous => previous.includes(source) ? previous : [...previous, source]);
            }}/>
        </span>
        <span className="block p-3 break-words">{resolved.name}</span>
    </Link>;
}

export function RecentlyViewed({id,name,slug,image,images}:{id:string;name:string;slug?:string;image?:string|null;images?:string[]}) {
    const [recent, setRecent] = useState<RecentProduct[]>([]);
    // The gallery array is rebuilt by the detail page on render; use a stable
    // value dependency so stock/quantity changes do not rewrite history.
    const galleryKey = JSON.stringify(images || []);
    useEffect(() => {
        try {
            const history = readRecentProducts(localStorage.getItem(RECENT_PRODUCTS_KEY));
            const current = makeRecentProduct({id, name, slug, image, images: JSON.parse(galleryKey)});
            setRecent(history.filter(row => row.id !== id).slice(0, 5));
            localStorage.setItem(RECENT_PRODUCTS_KEY, JSON.stringify(recordRecentProduct(history, current)));
        } catch { /* browsing remains functional with storage disabled */ }
    }, [id, name, slug, image, galleryKey]);
    if (!recent.length) return null;
    return <section className="site-card p-5 space-y-3">
        <h2 className="text-lg font-bold text-[#065975]">Recently viewed</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {recent.map(product => <RecentProductCard key={product.id} product={product}/>)}
        </div>
    </section>;
}
