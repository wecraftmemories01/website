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
    orderTotal?: number;
    orderSubtotal?: number;
    totalDiscountAmount?: number;
    effectiveSubtotalAfterCoupon?: number;
    originalDeliveryCharge?: number;
    shippingDiscountAmount?: number;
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
export type OrderFinancialSnapshot = Pick<HistoryOrder, 'orderTotal' | 'orderSubtotal' | 'totalDiscountAmount' | 'effectiveSubtotalAfterCoupon' | 'originalDeliveryCharge' | 'shippingDiscountAmount' | 'finalPayableAmount' | 'quotedDeliveryCharge' | 'coupon' | 'couponAmount'>;
export function financialAmounts(order: OrderFinancialSnapshot, fallbackSubtotal: number) {
    const subtotal = num(order.orderSubtotal ?? order.orderTotal ?? fallbackSubtotal);
    const discount = num(order.totalDiscountAmount ?? order.couponAmount ?? order.coupon?.discountAmount);
    const freeShipping = Boolean(order.coupon?.isFreeShipping);
    const modern = order.orderSubtotal != null || order.shippingDiscountAmount != null;
    const delivery = !modern && freeShipping ? 0 : num(order.quotedDeliveryCharge);
    const shippingSaved = num(order.shippingDiscountAmount ?? (freeShipping ? Math.max(0, num(order.originalDeliveryCharge ?? order.quotedDeliveryCharge) - delivery) : 0));
    const total = order.finalPayableAmount == null ? Math.round((Math.max(0, subtotal - discount) + delivery) * 100) / 100 : num(order.finalPayableAmount);
    return { subtotal, discount, delivery, total, freeShipping: delivery === 0 && freeShipping, shippingSaved };
}
export function orderAmounts(order: HistoryOrder, lines = orderLines(order)) {
    return { ...financialAmounts(order, lines.reduce((sum,line)=>sum+line.amount,0)), count: lines.reduce((sum,line)=>sum+line.quantity,0), refund:num(order.deliveryRefundAmount) };
}
export function orderStatus(status?: string) {
    const raw = status?.trim() || '';
    const key = raw.toUpperCase().replace(/[\s-]+/g,'_');
    const label = raw ? (/^[A-Z0-9_]+$/.test(raw) ? raw.toLowerCase().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()) : raw) : 'Status unavailable';
    const tone = key === 'DELIVERED' || key === 'REFUNDED' ? 'complete' : /CANCEL|FAILED|LOST|RETURN|REFUND|ATTEMPTED|ISSUE|REPLACEMENT/.test(key) ? 'attention' : /TRANSIT|OUT_FOR_DELIVERY|PICKED_UP/.test(key) ? 'shipping' : /PENDING|PROCESSING|CONFIRMED|AWAITING/.test(key) ? 'progress' : 'neutral';
    return {label, tone};
}
