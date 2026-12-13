'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import { CheckCircle2, ClipboardCopy, Mail, RefreshCw, Truck, Package, ExternalLink, ShieldCheck, KeyRound, MessageCircle, ChevronDown, ArrowRight, LockKeyhole, Clock3 } from 'lucide-react';
import {storefrontBase} from '@/lib/storefront';
import {parseTrackingToken,trackingLink,copyTrackingLink} from '@/lib/guestTracking';
type Shipment={courierName:string;trackingNumber:string;trackingUrl:string|null;courierWebsite:string|null;shippedAt:string|null;deliveredAt:string|null;status:string;timeline?:{status:string;date:string|null}[]};
type Tracking={orderNumber:number;status:string;timeline:{status:string;date:string|null;shipmentNumber?:number}[];shipments?:Shipment[]};
const dateLabel=(value:string|null)=>value?new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}):'';
export default function TrackOrder(){
    const [input,setInput]=useState(''),[activeToken,setActiveToken]=useState(''),[order,setOrder]=useState<Tracking|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[copy,setCopy]=useState('');
    const [number,setNumber]=useState(''),[email,setEmail]=useState(''),[recovery,setRecovery]=useState(''),[recoverError,setRecoverError]=useState(''),[sending,setSending]=useState(false);
    const [method,setMethod]=useState<'code'|'email'|'help'>('code');
    const [mobile,setMobile]=useState(''),[code,setCode]=useState(''),[support,setSupport]=useState('');
    useEffect(()=>{fetch(`${storefrontBase}/info`).then(r=>r.json()).then(d=>{if(typeof d.whatsapp==='string'&&/^[1-9]\d{9,14}$/.test(d.whatsapp))setSupport(d.whatsapp);}).catch(()=>{});},[]);
    const request=useRef<AbortController|null>(null);
    const load=useCallback(async(raw:string,keepCurrent=false)=>{
        request.current?.abort();const token=parseTrackingToken(raw);setCopy('');setError('');if(!keepCurrent)setOrder(null);
        if(!token){setOrder(null);setBusy(false);setActiveToken('');setError('Enter a valid private tracking link, or use the recovery options.');return;}
        const controller=new AbortController();request.current=controller;setBusy(true);setActiveToken(token);setInput(token);
        // The fragment is never sent in HTTP requests. Keep it for refresh, bookmarks and sharing the private link.
        if(location.hash!==`#${token}`)history.replaceState(history.state,'',`${location.pathname}#${token}`);
        try{const r=await fetch(`${storefrontBase}/track`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'});if(r.status===429)throw new Error('Too many tracking requests. Please try again in a minute.');const b=await r.json();if(!r.ok||b.ack!=='success')throw new Error(b.error||'Tracking is unavailable. Please retry.');if(!controller.signal.aborted)setOrder(b);}
        catch(e){if(!controller.signal.aborted){setOrder(null);setError(e instanceof Error?e.message:'Tracking unavailable');}}
        finally{if(!controller.signal.aborted)setBusy(false);}
    },[]);
    useEffect(()=>{const fromHash=()=>{if(location.hash)void load(location.hash);else{request.current?.abort();setActiveToken('');setInput('');setOrder(null);setError('');setBusy(false);}};fromHash();window.addEventListener('hashchange',fromHash);return()=>{request.current?.abort();window.removeEventListener('hashchange',fromHash);};},[load]);
    async function recover(){setRecovery('');setRecoverError('');setSending(true);try{
        const byCode=method==='code';
        const r=await fetch(`${storefrontBase}/track/${byCode?'recover-code':'recover'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(byCode?{orderNumber:number,mobile,code}:{orderNumber:number,email:email.trim()}),cache:'no-store',referrerPolicy:'no-referrer'});
        if(r.status===429)throw new Error('Too many requests. Please try again later.');const b=await r.json();if(!r.ok)throw new Error(b.error||'Unable to recover access.');
        if(byCode){setCode('');await load(b.trackingToken);setRecovery('Access restored. Save your private tracking link.');}else setRecovery(b.message);
    }catch(e){setRecoverError(e instanceof Error?e.message:'Unable to request link.');}finally{setSending(false);}}
    const fieldClass = "site-field mt-2 block w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-normal text-slate-800 placeholder:text-slate-400 focus:border-[#065975] focus:outline-none focus:ring-2 focus:ring-[#065975]/15";
    const lookupForm = (
        <form onSubmit={e=>{e.preventDefault();void load(input);}} className="space-y-3">
            <label className="block text-sm font-semibold text-[#173b4a]">
                Private tracking link
                <input value={input} onChange={e=>setInput(e.target.value)} type="password" autoComplete="off" spellCheck={false} required placeholder="Paste your private tracking link" className={fieldClass}/>
            </label>
            <button type="submit" disabled={busy} className="site-button-primary w-full disabled:opacity-60">
                {busy?'Checking…':'Check order'} <ArrowRight size={17} aria-hidden="true"/>
            </button>
        </form>
    );
    return (
        // RootLayout already provides the exact same width and gutters as the navigation.
        <div className="w-full min-w-0 space-y-5 pb-8 sm:space-y-7 sm:pb-12">
            <header className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl border border-[#d9e8e9] bg-gradient-to-r from-[#eaf6f7] via-[#f6fbfa] to-[#fff3e9] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
                <div className="min-w-0 space-y-2.5">
                    <p className="boutique-kicker uppercase">We Craft Memories <span aria-hidden="true">·</span> Order support</p>
                    <h1 className="site-section-title">Track your order</h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Follow your handmade order from our workshop to your doorstep.</p>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-white/90 bg-white/75 px-4 py-3 text-[#065975]">
                    <ShieldCheck size={25} className="shrink-0" aria-hidden="true"/>
                    <div><p className="text-sm font-semibold">Private order access</p><p className="text-xs text-slate-600">No account required</p></div>
                </div>
            </header>

            <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.55fr)] xl:gap-7">
                <div className="min-w-0 space-y-5 sm:space-y-6">
                    {order ? <>
                        <section className="site-card overflow-hidden" aria-labelledby="tracking-status-heading" aria-busy={busy}>
                            <div className="border-b border-[#deebef] bg-[#edf7f7] p-5 sm:p-8">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0 space-y-2">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-[#065975]">Order #{order.orderNumber}</p>
                                        <p className="text-sm text-slate-600">Current order status</p>
                                        <h2 id="tracking-status-heading" aria-live="polite" className="break-words text-2xl font-semibold leading-tight text-[#065975] sm:text-3xl">{order.status}</h2>
                                        <p className="text-sm text-slate-600">Latest update from our team</p>
                                    </div>
                                    <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#d0e6e8] bg-white text-[#065975] sm:size-16"><Package size={30} aria-hidden="true"/></div>
                                </div>
                                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                    <button type="button" onClick={()=>void load(activeToken,true)} disabled={busy} className="site-button-outline disabled:opacity-60"><RefreshCw size={17} className={busy?"motion-safe:animate-spin":""} aria-hidden="true"/> {busy?"Refreshing…":"Refresh status"}</button>
                                    <button type="button" onClick={async()=>setCopy(await copyTrackingLink(activeToken)?'Tracking link copied.':'Could not copy automatically. Select the link below.')} className="site-button-outline"><ClipboardCopy size={17} aria-hidden="true"/> Copy private link</button>
                                </div>
                                {copy&&<p role="status" className="mt-3 text-sm font-medium text-[#065975]">{copy}</p>}
                                {copy.startsWith('Could')&&<input readOnly value={trackingLink(activeToken)} onFocus={e=>e.target.select()} aria-label="Private tracking link" className={fieldClass}/>}
                            </div>
                            <div className="p-5 sm:p-8">
                                <h3 className="text-lg font-semibold text-[#173b4a]">Order updates</h3>
                                <p className="mt-1 text-sm text-slate-600">Order and shipment updates, with the most recent recorded events first.</p>
                                {order.timeline.length ? <ol className="mt-6">
                                    {order.timeline.map((s,i)=><li key={`${s.status}-${s.date}-${i}`} className="relative flex items-start gap-4 pb-6 last:pb-0 sm:gap-5">
                                        {i<order.timeline.length-1&&<span className="absolute bottom-0 left-[17px] top-9 border-l-2 border-[#deebef]" aria-hidden="true"/>}
                                        <span className={`relative grid size-9 shrink-0 place-items-center rounded-full ${i===0?'bg-[#065975] text-white':'bg-[#edf7f7] text-[#065975]'}`}><CheckCircle2 size={20} aria-hidden="true"/></span>
                                        <div className={`min-w-0 flex-1 rounded-xl border px-4 py-3 ${i===0?'border-[#cce3e6] bg-[#f4fafb]':'border-[#e8eff1] bg-white'}`}>
                                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><div className="min-w-0"><p className="break-words text-sm font-semibold text-[#173b4a]">{s.status}</p>{s.shipmentNumber&&<p className="mt-1 text-xs font-medium text-[#065975]">Shipment {s.shipmentNumber}</p>}</div>{i===0&&s.date&&<span className="text-xs font-medium text-[#065975]">Latest recorded update</span>}</div>
                                            {s.date&&<p className="mt-1 text-xs leading-relaxed text-slate-600">{dateLabel(s.date)}</p>}
                                        </div>
                                    </li>)}
                                </ol>:<p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">More order updates will appear here as your order progresses.</p>}
                            </div>
                        </section>
                        <section className="site-card p-5 sm:p-8" aria-labelledby="tracking-shipments-heading">
                            <div className="flex items-center gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf7f7] text-[#065975]"><Truck size={22} aria-hidden="true"/></div><div><h2 id="tracking-shipments-heading" className="text-lg font-semibold">Shipments</h2><p className="text-sm text-slate-600">Delivery and courier information</p></div></div>
                            {!order.shipments?.length?<div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-[#cddfe3] bg-[#f8fbfc] p-4 sm:p-5"><Clock3 size={21} className="mt-0.5 shrink-0 text-[#065975]" aria-hidden="true"/><div><p className="font-semibold text-sm">Awaiting shipment details</p><p className="mt-1 text-sm leading-relaxed text-slate-600">Shipment details will appear here once our team arranges delivery.</p></div></div>:<div className="mt-5 grid gap-4">{order.shipments.map((s,i)=><article key={i} className="min-w-0 rounded-xl border border-[#deebef] p-4 sm:p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Shipment {i+1}</p><h3 className="mt-1 break-words font-semibold">{s.courierName||'Courier details pending'}</h3></div><span className="rounded-full bg-[#edf7f7] px-3 py-1.5 text-xs font-semibold text-[#065975]">{s.status}</span></div>
                                {s.trackingNumber&&<div className="rounded-lg bg-slate-50 p-3 text-sm"><p className="text-xs text-slate-600">Tracking number</p><p className="mt-1 break-all font-semibold">{s.trackingNumber}</p></div>}
                                {(s.shippedAt||s.deliveredAt)&&<div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">{s.shippedAt&&<p>Shipped: {dateLabel(s.shippedAt)}</p>}{s.deliveredAt&&<p>Delivered: {dateLabel(s.deliveredAt)}</p>}</div>}
                                {!!s.timeline?.length&&<details className="text-sm"><summary className="cursor-pointer font-medium text-[#065975]">Shipment updates</summary><ul className="mt-2 space-y-1 text-slate-600">{s.timeline.map((event,j)=><li key={j}>{event.status}{event.date?` · ${dateLabel(event.date)}`:""}</li>)}</ul></details>}
                                {(s.trackingUrl||s.courierWebsite)&&<a href={s.trackingUrl||s.courierWebsite||undefined} target="_blank" rel="noopener noreferrer" className="site-button-outline w-full sm:w-auto">{s.trackingUrl?'Track courier shipment':'Visit courier website'} <ExternalLink size={15} aria-hidden="true"/></a>}
                            </article>)}</div>}
                        </section>
                    </>:<section className="site-card p-5 sm:p-8" aria-labelledby="tracking-lookup-heading">
                        <div className="flex items-center gap-3"><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#edf7f7] text-[#065975]"><Package size={26} aria-hidden="true"/></div><div><h2 id="tracking-lookup-heading" className="text-xl font-semibold">Find your order</h2><p className="mt-1 text-sm text-slate-600">Use the private link you saved after checkout.</p></div></div>
                        <div className="mt-6 rounded-xl border border-[#deebef] bg-[#f8fbfc] p-4 sm:p-6">{lookupForm}</div>
                        {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
                        {busy&&<p role="status" className="mt-4 flex items-center gap-2 text-sm text-slate-600"><RefreshCw size={16} className="motion-safe:animate-spin" aria-hidden="true"/> Loading the latest order updates…</p>}
                        <div className="mt-6 border-t border-[#deebef] pt-5"><p className="text-sm font-semibold">Can't find your link?</p><p className="mt-1 text-sm leading-relaxed text-slate-600">Use your private recovery code, order email, or contact our team. <button type="button" onClick={()=>document.getElementById("tracking-recover-heading")?.focus()} className="font-medium text-[#065975] underline underline-offset-4">See recovery options</button>.</p></div>
                    </section>}
                </div>

                <aside className="min-w-0 space-y-5 sm:space-y-6" aria-label="Order access and help">
                    <section id="recover" className="site-card p-5 sm:p-6" aria-labelledby="tracking-recover-heading">
                        <div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf7f7] text-[#065975]"><KeyRound size={21} aria-hidden="true"/></div><div><h2 id="tracking-recover-heading" tabIndex={-1} className="text-lg font-semibold leading-tight">Lost your tracking link?</h2><p className="mt-1.5 text-sm leading-relaxed text-slate-600">Choose a recovery method. Email is not required.</p></div></div>
                        <fieldset className="mt-5 min-w-0 space-y-2.5" disabled={sending}>
                            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">Recovery method</legend>
                            {(['code','email','help'] as const).map(m=>{
                                const selected=method===m;
                                const Icon=m==='code'?KeyRound:m==='email'?Mail:MessageCircle;
                                return <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-[#065975]/25 ${selected?'border-[#81b9c4] bg-[#eff8f9]':'border-[#deebef] bg-white hover:bg-slate-50'}`}>
                                    <input type="radio" name="recovery-method" checked={selected} onChange={()=>{setMethod(m);setRecovery('');setRecoverError('');}} className="size-4 shrink-0 accent-[#065975]"/>
                                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{m==='code'?'Private recovery code':m==='email'?'Email me a link':'WhatsApp / customer support'}</span><span className="mt-0.5 block text-xs text-slate-600">{m==='code'?'Use the code saved at checkout':m==='email'?'Send to your original order email':'Get help from our team'}</span></span><Icon size={18} className="shrink-0 text-[#065975]" aria-hidden="true"/>
                                </label>;
                            })}
                        </fieldset>
                        <div className="mt-5 border-t border-[#deebef] pt-5">
                            {method==='help'?<div className="space-y-4 text-sm"><p className="leading-relaxed text-slate-600">Lost both the link and code? Contact our team. We will verify your order and send access only to the original saved contact number.</p><label className="block font-medium">Order number (if known)<input inputMode="numeric" value={number} onChange={e=>setNumber(e.target.value.replace(/\D/g,'').slice(0,15))} placeholder="e.g. 1062" className={fieldClass}/></label>{support&&<a className="site-button-primary w-full" href={`https://wa.me/${support}?text=${encodeURIComponent(`Hello We Craft Memories, I need help recovering guest order access${number?` for order #${number}`:''}.`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true"/> Open WhatsApp support</a>}<Link href="/contact" className="site-button-outline w-full">Contact our team</Link><p className="text-xs leading-relaxed text-slate-600">Do not send your recovery code, payment credentials or OTP to support.</p></div>:<form onSubmit={e=>{e.preventDefault();void recover();}} className="space-y-4">
                                <label className="block text-sm font-medium">Order number<input required inputMode="numeric" pattern="[0-9]+" maxLength={15} value={number} onChange={e=>setNumber(e.target.value)} placeholder="e.g. 1062" className={fieldClass}/></label>
                                {method==='email'?<label className="block text-sm font-medium">Order email<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email used at checkout" className={fieldClass}/></label>:<>
                                    <label className="block text-sm font-medium">Checkout mobile number<input required type="tel" autoComplete="tel" maxLength={25} value={mobile} onChange={e=>setMobile(e.target.value)} placeholder="Mobile used at checkout" className={fieldClass}/></label>
                                    <label className="block text-sm font-medium">Private recovery code<input required type="password" autoComplete="off" maxLength={32} value={code} onChange={e=>setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" className={fieldClass}/></label>
                                </>}
                                <button type="submit" disabled={sending} className="site-button-primary w-full disabled:opacity-60">{sending?'Requesting…':method==='code'?'Recover tracking access':'Email my tracking link'}</button>
                            </form>}
                            {recovery&&<p role="status" className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-900">{recovery}</p>}{recoverError&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{recoverError}</p>}
                        </div>
                    </section>
                    {order&&<details className="site-card group p-5 sm:p-6"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#065975] [&::-webkit-details-marker]:hidden"><span className="flex items-center gap-2"><Package size={18} aria-hidden="true"/> Track another order</span><ChevronDown size={18} className="shrink-0 group-open:rotate-180" aria-hidden="true"/></summary><div className="mt-4 border-t border-[#deebef] pt-4">{lookupForm}</div></details>}
                    <section className="rounded-2xl border border-[#deebef] bg-[#f5fafb] p-5 sm:p-6">
                        <div className="flex items-start gap-3"><LockKeyhole size={20} className="mt-0.5 shrink-0 text-[#065975]" aria-hidden="true"/><div><h2 className="text-sm font-semibold">Keep your order access private</h2><p className="mt-1.5 text-xs leading-relaxed text-slate-600">Anyone with your private link can view order and shipment updates. Save your link and recovery code somewhere safe.</p></div></div>
                        <div className="mt-4 border-t border-[#deebef] pt-4 text-sm text-slate-600">Registered customer? <Link href="/profile" className="font-semibold text-[#065975] underline underline-offset-4">View your orders</Link>.</div>
                    </section>
                </aside>
            </div>
        </div>
    );
}
