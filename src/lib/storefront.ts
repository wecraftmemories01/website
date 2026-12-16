export const storefrontBase = (process.env.NEXT_PUBLIC_API_BASE || '/v1').replace(/\/+$/, '') + '/storefront';
export type Step = 'visit'|'view_item'|'add_to_cart'|'begin_checkout'|'payment_attempt'|'purchase'|'whatsapp_click';
export function trackStep(step: Step, params: Record<string, unknown> = {}) {
  try {
    if (typeof window === 'undefined' || ['/homepage-preview','/review','/track-order','/guest-order-success','/guest-order-failed'].includes(location.pathname) || localStorage.getItem('wcm_analytics_consent_v1') !== 'yes') return;
    let session = sessionStorage.getItem('wcm_storefront_session');
    if (!session) { session = crypto.randomUUID(); sessionStorage.setItem('wcm_storefront_session', session); }
    void fetch(`${storefrontBase}/event`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session,step}),keepalive:true}).catch(()=>{});
    const w=window as Window & {dataLayer?: unknown[]; gtag?: (...args: unknown[])=>void};
    if (step !== 'visit') { if(w.gtag) w.gtag('event',step,params); else if(w.dataLayer) w.dataLayer.push({event:step,...params}); }
  } catch { /* analytics must never block shopping */ }
}
export async function closeCartHelp(){try{const token=localStorage.getItem('wcm_cart_help_token');if(!token)return;const r=await fetch(`${storefrontBase}/cart-help/close`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),keepalive:true});if(r.ok)localStorage.removeItem('wcm_cart_help_token');}catch{/* preserve code for retry */}}
