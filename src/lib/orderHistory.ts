export type HistoryProduct = {
    productId: string;
    productNameSnapshot: string;
    quantity: number;
    sellPrice: number;
    productImage?: string | null;
};
export type HistoryOrder = {
    _id: string;
    orderId?: string;
    orderNumber: string | number;
    purchaseDate: string;
    orderStatus?: { status: string; date?: string };
    orderTotal: number;
    finalPayableAmount?: number;
    quotedDeliveryCharge?: number;
    deliveryRefundAmount?: number;
    isDeliveryChargeRefunded?: boolean;
    couponAmount?: number;
    coupon?: { code?: string; discountAmount?: number; isFreeShipping?: boolean };
    orderProductsDetails?: HistoryProduct[];
    orderHampersDetails?: { hamperId: string; hamperNameSnapshot: string; hamperImage?: string | null; quantity: number; sellPrice: number; totalPrice: number }[];
};
export type HistoryLine = { key: string; name: string; href: string; image?: string | null; quantity: number; amount: number; kind: 'product' | 'hamper' };
const num = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;
export function orderLines(order: HistoryOrder): HistoryLine[] {
    const map = new Map<string, HistoryLine>();
    function add(kind: HistoryLine['kind'], id: string, name: string, image: string | null | undefined, quantity: number, amount: number) {
        const key = `${kind}:${id || name}`;
        const prev = map.get(key);
        if (prev) { prev.quantity += num(quantity); prev.amount += num(amount); if (!prev.image) prev.image = image; }
        else map.set(key, {key, kind, name, image, quantity: num(quantity), amount: num(amount), href: id ? `/${kind === 'hamper' ? 'hampers' : 'products'}/${encodeURIComponent(id)}` : `/${kind === 'hamper' ? 'hampers' : 'products'}`});
    }
    for (const p of order.orderProductsDetails || []) add('product', p.productId, p.productNameSnapshot || 'Product', p.productImage, p.quantity, num(p.sellPrice)*num(p.quantity));
    for (const h of order.orderHampersDetails || []) add('hamper', h.hamperId, h.hamperNameSnapshot || 'Gift hamper', h.hamperImage, h.quantity, h.totalPrice ?? num(h.sellPrice)*num(h.quantity));
    return [...map.values()];
}
export function orderAmounts(order: HistoryOrder, lines = orderLines(order)) {
    const subtotal = order.orderTotal == null ? lines.reduce((sum,line)=>sum+line.amount,0) : num(order.orderTotal);
    const delivery = num(order.quotedDeliveryCharge);
    const discount = num(order.coupon?.discountAmount ?? order.couponAmount);
    // Keep the stored payable amount authoritative; this is not an outstanding balance.
    const total = order.finalPayableAmount == null ? Math.round((Math.max(0,subtotal-discount)+(order.coupon?.isFreeShipping?0:delivery))*100)/100 : num(order.finalPayableAmount);
    return {subtotal, delivery, discount, total, count: lines.reduce((sum,line)=>sum+line.quantity,0), refund:num(order.deliveryRefundAmount), freeShipping: Boolean(order.coupon?.isFreeShipping)};
}
export function orderStatus(status?: string) {
    const raw = status?.trim() || '';
    const key = raw.toUpperCase().replace(/[\s-]+/g,'_');
    const label = raw ? (/^[A-Z0-9_]+$/.test(raw) ? raw.toLowerCase().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()) : raw) : 'Status unavailable';
    const tone = key === 'DELIVERED' || key === 'REFUNDED' ? 'complete' : /CANCEL|FAILED|LOST|RETURN|REFUND|ATTEMPTED|ISSUE|REPLACEMENT/.test(key) ? 'attention' : /TRANSIT|OUT_FOR_DELIVERY|PICKED_UP/.test(key) ? 'shipping' : /PENDING|PROCESSING|CONFIRMED|AWAITING/.test(key) ? 'progress' : 'neutral';
    return {label, tone};
}
