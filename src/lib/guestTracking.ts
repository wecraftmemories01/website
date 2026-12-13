export function parseTrackingToken(value: string): string {
    const raw = value.trim().split('#').pop() || '';
    return /^[a-f0-9]{64}$/.test(raw) ? raw : '';
}
export function trackingLink(token: string): string {
    return `${window.location.origin}/track-order#${token}`;
}
export async function copyPrivateText(link: string): Promise<boolean> {
    try { await navigator.clipboard.writeText(link); return true; } catch { /* older browsers */ }
    const input = document.createElement('textarea');
    input.value = link;
    input.style.position = 'fixed'; input.style.opacity = '0';
    document.body.appendChild(input); input.select();
    try { return document.execCommand('copy'); } catch { return false; } finally { input.remove(); }
}

export async function copyTrackingLink(token: string): Promise<boolean> { return copyPrivateText(trackingLink(token)); }
export function normalizeGuestMobile(value: string): string {
    if (!/^[+0-9 ()-]{1,25}$/.test(value)) return '';
    const digits=value.replace(/\D/g,'');
    return /^[6-9]\d{9}$/.test(digits)?`91${digits}`:/^91[6-9]\d{9}$/.test(digits)?digits:'';
}
export function whatsAppSelfSave(mobile:string,orderNumber:string,amount:number,link:string,code:string):string {
    const target=normalizeGuestMobile(mobile);
    if(!target||!link||!code)return '';
    const message=["We Craft Memories | My order receipt",`Order #${orderNumber}`,`Amount paid: ₹${amount.toFixed(2)}`,`Private tracking link: ${link}`,`Private recovery code: ${code}`,"Keep these details private. Saved for my own reference."].join('\n\n');
    return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}
