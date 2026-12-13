"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Copy, Download, KeyRound, MessageCircle, PackageCheck, ShieldCheck } from "lucide-react";
import { downloadReceipt } from "@/lib/guestReceipt";
import { financialAmounts } from "@/lib/orderHistory";
import { copyPrivateText, copyTrackingLink, parseTrackingToken, trackingLink, whatsAppSelfSave } from "@/lib/guestTracking";
import { clearCart } from "@/lib/cart";
import OrderConfirmationView, {
    type ConfirmationOrder,
    OrderConfirmationState,
} from "./OrderConfirmationView";

export default function GuestOrderSuccessClient({ token }: { token: string }) {
    const [tracking,setTracking]=useState('');
    const [copyMessage,setCopyMessage]=useState('');
    const [code,setCode]=useState('');
    const [whatsappOptIn,setWhatsappOptIn]=useState(false);
    const [fallbackReference,setFallbackReference]=useState('');
    useEffect(()=>{try{const t=JSON.parse(sessionStorage.getItem('wcm_guest_tracking')||'null');if(t?.confirmation===token&&typeof t.tracking==='string'){setTracking(parseTrackingToken(t.tracking));setCode(typeof t.code==='string'&&/^[A-HJ-NP-Z2-9]{4}(?:-[A-HJ-NP-Z2-9]{4}){2}$/.test(t.code)?t.code:'');setFallbackReference(String(t.orderNumber??''));}}catch{}},[token]);
    const [order, setOrder] = useState<ConfirmationOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            setLoading(true);
            setError("");
            setOrder(null);setWhatsappOptIn(false);
            try {
                const base = (process.env.NEXT_PUBLIC_API_BASE || "/v1").replace(
                    /\/+$/,
                    "",
                );
                const url = `${base}/sell_order/order/guest/detail`;
                const response = await fetch(url, {
                    method: "POST",
                    headers: {"Content-Type":"application/json"},
                    body: JSON.stringify({token}),
                    signal: controller.signal,
                    cache: "no-store",
                });
                if (!response.ok)
                    throw new Error(
                        "This guest order link may have expired. Use Track Order to recover access or contact us for help.",
                    );
                const json = await response.json();
                const result = json?.data as ConfirmationOrder | undefined;
                if (!result || typeof result !== "object")
                    throw new Error(
                        "We couldn't find details for this guest order.",
                    );
                if (controller.signal.aborted) return;
                if (json.data && Object.prototype.hasOwnProperty.call(json.data, "trackingToken")) setTracking(parseTrackingToken(String(json.data.trackingToken || "")));
                setCode(typeof json.data.recoveryCode==='string'?json.data.recoveryCode:'');
                setWhatsappOptIn(json.data.guestWhatsAppOptIn===true);
                setOrder(result);
                clearCart();
            } catch (err) {
                if (controller.signal.aborted) return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load this guest order.",
                );
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        void load();
        return () => controller.abort();
    }, [token]);

    if (loading) return <OrderConfirmationState loading guest />;
    const reference=String(order?.orderNumber??order?.orderId??fallbackReference);
    const items=[...(order?.orderProductsDetails||[]).map(p=>({name:p.productNameSnapshot||'Product',quantity:p.quantity??1,total:p.totalPrice??(p.sellPrice??0)*(p.quantity??1)})),...(order?.orderHampersDetails||[]).map(p=>({name:p.hamperNameSnapshot||'Hamper',quantity:p.quantity??1,total:p.totalPrice??(p.sellPrice??0)*(p.quantity??1)}))];
    const amounts=financialAmounts(order||{},items.reduce((sum,p)=>sum+p.total,0));
    const link=tracking?trackingLink(tracking):'';
    const whatsapp=order&&code&&link?whatsAppSelfSave(order.customerDetails?.customerMobileSnapshot||'',reference,amounts.total,link,code):'';
    function saveReceipt(){
        if(!order)return;
        downloadReceipt([{text:`Order #${reference} | Order confirmation`,bold:true},{text:`Date: ${order.purchaseDate?new Date(order.purchaseDate).toLocaleDateString('en-IN'):''}`},{text:''},...items.map(p=>({text:`${p.quantity} x ${p.name} | INR ${p.total.toFixed(2)}`})),{text:''},{text:`Subtotal: INR ${amounts.subtotal.toFixed(2)}`},{text:`Discount: INR ${amounts.discount.toFixed(2)}`},{text:`Delivery: INR ${amounts.delivery.toFixed(2)}`},{text:`Amount paid: INR ${amounts.total.toFixed(2)}`,bold:true},{text:''},{text:'Private tracking link:',bold:true},{text:link||'Request access via Track Order'},{text:`Private recovery code: ${code||'Not available'}`,bold:true},{text:'Keep this receipt private. This is an order receipt, not a tax invoice.'}],reference);
    }
    const secondaryAction = "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-[#cfe4e9] bg-white px-3 py-2 text-center text-sm font-semibold text-[#065975] transition hover:bg-[#edf7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065975]";
    const trackingCard = (
        <section aria-labelledby="guest-access-title" className="min-w-0 overflow-hidden rounded-[24px] border border-[#e1eff1] bg-white shadow-[0_8px_34px_rgba(29,65,48,0.045)] print:hidden">
            <div className="flex items-start gap-3 border-b border-[#e1eff1] px-5 py-5 sm:px-7 sm:py-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#e6f7f9] text-[#065975]"><ShieldCheck aria-hidden="true" className="h-5 w-5" /></span>
                <div className="min-w-0">
                    <h2 id="guest-access-title" className="text-[17px] font-bold tracking-[-0.025em] text-[#203f34] sm:text-[19px]">Save your private order access</h2>
                    <p className="mt-1 text-sm leading-6 text-[#607987]">Track your order anytime, even without an account or email. Keep your link and recovery code private.</p>
                    {!order && reference && <p className="mt-2 text-sm font-semibold text-[#065975]">Order #{reference}</p>}
                </div>
            </div>
            <div className="space-y-5 p-5 sm:p-7">
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {tracking ? <a href={`/track-order#${tracking}`} className="site-button-primary flex min-h-11 min-w-0 items-center justify-center gap-2 text-center sm:col-span-2 xl:col-span-1"><PackageCheck aria-hidden="true" className="h-4 w-4 shrink-0" /> Track your order <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></a> : <Link href="/track-order" className="site-button-primary flex min-h-11 items-center justify-center gap-2 sm:col-span-2 xl:col-span-1"><KeyRound aria-hidden="true" className="h-4 w-4" /> Request tracking link</Link>}
                    {tracking && <button type="button" className={secondaryAction} onClick={async()=>setCopyMessage(await copyTrackingLink(tracking)?'Tracking link copied.':'Copy unavailable. Select the link below.')}><Copy aria-hidden="true" className="h-4 w-4 shrink-0" /> Copy tracking link</button>}
                    {order && <button type="button" className={secondaryAction} onClick={saveReceipt}><Download aria-hidden="true" className="h-4 w-4 shrink-0" /> Download PDF receipt</button>}
                </div>
                {(code && tracking || whatsapp) && <div className={`grid min-w-0 gap-3 ${code && tracking && whatsapp ? 'xl:grid-cols-2' : ''}`}>
                    {code && tracking && <div className="flex min-w-0 flex-col items-start rounded-2xl border border-[#dcebf0] bg-[#f3f9fa] p-4 sm:p-5">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#173b4a]"><KeyRound aria-hidden="true" className="h-4 w-4 shrink-0 text-[#065975]" /> Private recovery code</div>
                        <p className="mt-3 select-all break-all font-mono text-lg font-bold tracking-wide text-[#065975] sm:text-xl">{code}</p>
                        <p className="mb-4 mt-2 text-xs leading-5 text-[#607987]">Use this code with your order number and checkout mobile if you lose your link.</p>
                        <button type="button" className={`${secondaryAction} mt-auto w-full sm:w-auto`} onClick={async()=>setCopyMessage(await copyPrivateText(code)?'Recovery code copied.':'Could not copy. Select the code above.')}><Copy aria-hidden="true" className="h-4 w-4 shrink-0" /> Copy recovery code</button>
                    </div>}
                    {whatsapp && <div className="flex min-w-0 flex-col items-start rounded-2xl border border-[#dce9df] bg-[#f1f7f0] p-4 sm:p-5">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#28513d]"><MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Save to WhatsApp</div>
                        {whatsappOptIn && <p className="mt-2 text-xs font-semibold text-[#28513d]">Your WhatsApp preference is saved</p>}
                        <p className="mb-4 mt-2 text-xs leading-5 text-[#426650]">Opens a message to your checkout mobile. Press Send in WhatsApp to save it. This is not an automatic business message.</p>
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-[#105737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45] sm:w-auto"><MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Save order to my WhatsApp</a>
                    </div>}
                </div>}
                {copyMessage && <p role="status" className="rounded-xl bg-[#edf7f7] px-3 py-2 text-sm text-[#065975]">{copyMessage}</p>}
                {copyMessage.startsWith('Copy unavailable') && <input aria-label="Private tracking link" readOnly value={link} onFocus={e=>e.target.select()} className="w-full min-w-0 rounded-lg border border-[#cfe4e9] p-2 text-xs" />}
                <p className="border-t border-[#e1eff1] pt-4 text-xs leading-5 text-[#607987]">Lost your link? <Link href="/track-order" className="font-semibold text-[#065975] underline underline-offset-2">Recover access with your code, email or customer support.</Link></p>
            </div>
        </section>
    );
    if (!order) return <OrderConfirmationState message={error || undefined} guest guestAccess={trackingCard} />;
    return <OrderConfirmationView order={order} guest guestAccess={trackingCard} />;
}
