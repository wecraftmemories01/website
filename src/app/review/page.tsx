'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Star, Heart, CheckCircle2, AlertCircle, Loader2, Camera, ArrowRight, MessageCircle} from 'lucide-react';
import {storefrontBase} from '@/lib/storefront';
import {parseReviewCode,resolveReviewCode,REVIEW_HISTORY_KEY} from '@/lib/reviewInvitation';
import './review.css';

type Failure = {message:string; retryable:boolean};
type ReviewState = 'checking'|'missing'|'ready'|'failed'|'done';
function rememberCode(code:string) {
    try { history.replaceState({...history.state,[REVIEW_HISTORY_KEY]:code||null},'',location.pathname+location.search); }
    catch { /* If history is blocked, keep the original fragment available for refresh. */ }
}
async function postReview(path:string,body:Record<string,unknown>,signal?:AbortSignal) {
    const response=await fetch(`${storefrontBase}/review/${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',referrerPolicy:'no-referrer',signal});
    const payload=await response.json().catch(()=>null);
    if(!response.ok || payload?.ack!=='success') {
        if(response.status===404 && payload?.ack==='failure') throw {message:'This invitation is invalid, expired or already used. Please request a fresh link from our team.',retryable:false} satisfies Failure;
        if(response.status===429) throw {message:'Too many attempts. Please try again in a minute.',retryable:true} satisfies Failure;
        if(!payload || response.status>=500 || response.status===404) throw {message:'Our review service is currently unavailable. Please try again or contact us.',retryable:true} satisfies Failure;
        throw {message:typeof payload.error==='string'?payload.error:'We could not complete your request. Please try again.',retryable:true} satisfies Failure;
    }
    return payload;
}
function toFailure(error:unknown):Failure {
    if(error && typeof error==='object' && 'message' in error && 'retryable' in error) return error as Failure;
    return {message:'We could not connect to the review service. Check your connection and try again.',retryable:true};
}
async function jpeg(file:File) {
    if(!file.type.startsWith('image/')||file.size>15*1024*1024) throw new Error('Choose an image under 15 MB.');
    const url=URL.createObjectURL(file);
    try {
        const image=new Image();image.src=url;await image.decode();
        const scale=Math.min(1,800/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Cannot process image');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
        let result=canvas.toDataURL('image/jpeg',.75);if(result.length>300000)result=canvas.toDataURL('image/jpeg',.4);if(result.length>300000)throw new Error('Choose a smaller image.');return result;
    } finally {URL.revokeObjectURL(url);}
}
export default function ReviewPage(){
    const [token,setToken]=useState(''),[attempt,setAttempt]=useState(0),[state,setState]=useState<ReviewState>('checking'),[product,setProduct]=useState(''),[manual,setManual]=useState(''),[failure,setFailure]=useState<Failure|null>(null);
    const [name,setName]=useState(''),[rating,setRating]=useState(5),[text,setText]=useState(''),[photo,setPhoto]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false);
    useEffect(()=>{
        function readInvitation(){
            const code=resolveReviewCode(location.hash,history.state?.[REVIEW_HISTORY_KEY]);
            if(code){rememberCode(code);setState('checking');setToken(code);setAttempt(v=>v+1);}
            else {if(location.hash)rememberCode('');setToken('');setFailure(null);setState('missing');}
        }
        readInvitation();window.addEventListener('hashchange',readInvitation);return()=>window.removeEventListener('hashchange',readInvitation);
    },[]);
    useEffect(()=>{
        if(!token)return;
        const controller=new AbortController();setState('checking');setFailure(null);setProduct('');
        postReview('invitation',{token},controller.signal).then(payload=>{if(!controller.signal.aborted){setProduct(typeof payload.productName==='string'?payload.productName:'Your handmade purchase');setState('ready');}}).catch(error=>{if(!controller.signal.aborted){setFailure(toFailure(error));setState('failed');}});
        return()=>controller.abort();
    },[token,attempt]);
    function useManual(){const code=parseReviewCode(manual);if(!code){setFailure({message:'Please paste the complete review link or its 64-character invitation code.',retryable:false});return;}rememberCode(code);setManual('');setToken(code);setAttempt(v=>v+1);}
    return <section className="wcm-review">
        <aside className="wcm-review-intro"><span>HANDMADE WITH HEART</span><Heart size={48} strokeWidth={1.2}/><h1>Little things.<br/>Lovely memories.</h1><p>Your experience helps other shoppers discover thoughtful handmade gifts and helps us improve.</p><div className="wcm-review-verified"><CheckCircle2 size={19}/> Feedback from an actual purchase</div><p className="wcm-review-note">No account or sign-in required.</p></aside>
        <div className="wcm-review-body">
            {state==='done'?<div role="status" className="wcm-review-state"><CheckCircle2 size={44}/><h2>Thank you for your review!</h2><p>Your feedback has been submitted for moderation.</p><Link className="wcm-review-primary" href="/products">Explore the collection <ArrowRight size={17}/></Link></div>:<>
                <span className="wcm-review-kicker">YOUR HANDMADE EXPERIENCE</span><h2>Share your feedback</h2>
                {state==='checking'&&<div className="wcm-review-state" role="status"><Loader2 className="animate-spin" size={28}/><p>Checking your private invitation…</p></div>}
                {failure&&<div className="wcm-review-error" role="alert"><AlertCircle size={19}/><span>{failure.message}</span></div>}
                {state==='failed'&&failure?.retryable&&<button className="wcm-review-primary" onClick={()=>setAttempt(v=>v+1)}>Try again</button>}
                {(state==='missing'||state==='failed')&&<form className="wcm-review-form" onSubmit={e=>{e.preventDefault();useManual();}}><p>{state==='missing'?'Open the private review link we shared with you, or paste it below.':'Have another invitation? Paste the complete link below.'}</p><label>Private review link or code<input type="password" autoComplete="off" value={manual} onChange={e=>setManual(e.target.value)} required/></label><button className="wcm-review-primary">Open review <ArrowRight size={16}/></button></form>}
                {state==='ready'&&<form className="wcm-review-form" onSubmit={async e=>{e.preventDefault();if(busy||!consent)return;setBusy(true);setFailure(null);try{await postReview('submit',{token,name:name.trim(),rating,text:text.trim(),photo,consent});rememberCode('');setState('done');}catch(error){setFailure(toFailure(error));}finally{setBusy(false);}}}>
                    <div className="wcm-review-product"><span>YOUR PURCHASE</span><strong>{product}</strong></div>
                    <fieldset disabled={busy}><legend>How would you rate your purchase?</legend><div className="wcm-review-stars">{[1,2,3,4,5].map(n=><label key={n} title={`${n} star${n===1?'':'s'}`}><input type="radio" name="rating" value={n} checked={rating===n} onChange={()=>setRating(n)} aria-label={`${n} star${n===1?'':'s'}`}/><Star aria-hidden="true" size={31} fill={n<=rating?'currentColor':'none'} className={n<=rating?'selected':''}/></label>)}</div><p className="wcm-review-rating-label">{['','Not satisfied','Could be better','Good','Very good','Loved it'][rating]}</p></fieldset>
                    <label>Your display name<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} disabled={busy} placeholder="Name shown with your review"/></label>
                    <label>Tell us about your experience<textarea required maxLength={2000} rows={5} value={text} onChange={e=>setText(e.target.value)} disabled={busy} placeholder="What did you like? What could we improve?"/></label>
                    <label className="wcm-review-upload"><Camera size={21}/><span>Share a product photo (optional)</span><input type="file" accept="image/*" disabled={busy} onChange={async e=>{const file=e.target.files?.[0];setPhoto('');setFailure(null);if(file){setBusy(true);try{setPhoto(await jpeg(file));}catch(err){setFailure({message:err instanceof Error?err.message:'Invalid photo',retryable:false});}finally{setBusy(false);}}}}/></label>
                    {photo&&<div className="wcm-review-photo"><img src={photo} alt="Selected review photo"/><button type="button" onClick={()=>setPhoto('')} disabled={busy}>Remove photo</button></div>}
                    <label className="wcm-review-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required disabled={busy}/><span>I agree to publish my display name, review and optional photo. Please avoid personal information in the review and photo.</span></label>
                    <button className="wcm-review-primary" disabled={busy||!consent}>{busy?'Please wait…':'Submit review'} <ArrowRight size={17}/></button>
                </form>}
                <Link href="/contact" className="wcm-review-help"><MessageCircle size={17}/> Need help? Contact our team.</Link>
            </>}
        </div>
    </section>;
}
