import { API_BASE } from '@/lib/seo';
export const dynamic='force-dynamic';
export async function GET(){
 try{
  const base=(process.env.SEO_API_BASE||API_BASE).replace(/\/+$/,'');
  const res=await fetch(`${base}/seo/merchant-feed`,{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!res.ok||!res.headers.get('content-type')?.includes('xml'))throw new Error('Feed unavailable');
  const xml=await res.text();
  if(!xml.startsWith('<?xml')||!xml.includes('xmlns:g="http://base.google.com/ns/1.0"')||!xml.includes('<item>'))throw new Error('Invalid or empty feed');
  return new Response(xml,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=60','X-Robots-Tag':'noindex'}});
 }catch{return new Response('Merchant feed temporarily unavailable or not activated',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'300'}});}
}
