'use client';
import {useEffect,useState,useRef,type MouseEvent} from 'react';
import HomeIntro from './HomeIntro';
import HomePageClient from './HomePageClient';
import type {HomepageSettings} from '@/lib/homepage';
import type {loadHomeIntro,loadHomeCatalogue} from '@/lib/homepageData';
type Data={settings:HomepageSettings;intro:Awaited<ReturnType<typeof loadHomeIntro>>;catalogue:Awaited<ReturnType<typeof loadHomeCatalogue>>};
export default function HomepagePreview(){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState('');
 const parentOrigin=useRef('');
 useEffect(()=>{
  if(window.parent===window){setError('Open Show preview from Homepage Management to view an unpublished draft.');return;}
  try{parentOrigin.current=new URL(document.referrer).origin;}catch{setError('The admin preview origin could not be identified.');return;}
  const origin=parentOrigin.current;let received=false;const controller=new AbortController();
  const send=(type:string,message?:string)=>window.parent.postMessage({type,message},origin);
  const listener=async(e:MessageEvent)=>{
   if(e.source!==window.parent||e.origin!==origin)return;
   if(e.data?.type==='wcm-homepage-preview:ping'){if(!received)send('wcm-homepage-preview:ready');return;}
   if(e.data?.type!=='wcm-homepage-preview:draft'||received)return;
   received=true;
   try{
    const result=await fetch('/api/homepage-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(e.data.draft),cache:'no-store',credentials:'omit',signal:controller.signal});
    const payload=await result.json();if(!result.ok)throw Error(payload.error||'Could not load draft');
    if(!controller.signal.aborted)setData(payload as Data);
   }catch(e){if(!controller.signal.aborted){const message=e instanceof Error?e.message:'Could not load draft';setError(message);send('wcm-homepage-preview:error',message);}}
  };
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();send('wcm-homepage-preview:close');}};
  window.addEventListener('message',listener);window.addEventListener('keydown',escape);send('wcm-homepage-preview:ready');
  return()=>{controller.abort();window.removeEventListener('message',listener);window.removeEventListener('keydown',escape);};
 },[]);
 useEffect(()=>{if(data&&parentOrigin.current)window.parent.postMessage({type:'wcm-homepage-preview:rendered'},parentOrigin.current);},[data]);
 // Allow presentation controls, but never open links, cart, wishlist, or checkout from a draft.
 function guard(e:MouseEvent){const target=e.target as Element;const action=target.closest('a,button,input,select,textarea,[role=button]');if(action&&!action.matches('button.home-v257-rotation,button.home-v257-arrow,.home-v257-dots button,.home-product-tabs button,.home-more-products button,.home-rail-buttons button,button.home-v256-review-retry')){e.preventDefault();e.stopPropagation();}}
 if(error)return <p role="alert" className="p-6 text-sm text-rose-700">{error}</p>;
 if(!data)return <p role="status" className="p-6 text-sm text-slate-600">Waiting for homepage draft…</p>;
 return <div className="boutique-home home-editorial" onClickCapture={guard} onAuxClickCapture={guard} onSubmitCapture={e=>{e.preventDefault();e.stopPropagation();}}><HomeIntro settings={data.settings} photos={data.intro.categories} bannerProducts={data.intro.bannerProducts}/><HomePageClient settings={data.settings} {...data.catalogue}/></div>;
}
