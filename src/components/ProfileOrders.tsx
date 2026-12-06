"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import api from "@/services/api";
import { publicImageUrl } from "@/lib/publicImageUrl";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Package, Search, SlidersHorizontal, ShoppingBag, RefreshCw, Gift, X, CheckCircle2, Truck, Clock, AlertCircle } from "lucide-react";
import { orderLines, orderAmounts, orderStatus, type HistoryOrder, type HistoryLine } from "@/lib/orderHistory";

const currency = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
function dateLabel(value?: string, monthOnly = false) {
    if (!value || !Number.isFinite(new Date(value).getTime())) return monthOnly ? "Date unavailable" : "—";
    return new Date(value).toLocaleDateString("en-IN", { month: monthOnly ? "long" : "short", year: "numeric", ...(monthOnly ? {} : {day: "numeric"}), timeZone: "Asia/Kolkata" });
}
function dayKey(value?: string) {
    if (!value || !Number.isFinite(new Date(value).getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Kolkata"}).format(new Date(value));
}
/** Use the same-origin Next.js optimizer for API uploads. Direct requests can
 * be rejected by the API's Helmet Cross-Origin-Resource-Policy header. */
function OrderThumbnail({line}: {line: HistoryLine}) {
    const imageUrl = publicImageUrl(line.image);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    return <span className="wcm-oh-thumb" aria-hidden="true">
        {imageUrl && failedUrl !== imageUrl ? <Image
            src={imageUrl}
            alt=""
            fill
            sizes="64px"
            style={{objectFit:"cover"}}
            onError={() => setFailedUrl(imageUrl)}
        /> : line.kind === 'hamper' ? <Gift size={22} strokeWidth={1.5}/> : <ShoppingBag size={22} strokeWidth={1.5}/>}
    </span>;
}
function OrderCard({order}: {order: HistoryOrder}) {
    const [expanded,setExpanded] = useState(false);
    const lines = orderLines(order);
    const amounts = orderAmounts(order,lines);
    const status = orderStatus(order.orderStatus?.status);
    const Icon = status.tone === 'complete' ? CheckCircle2 : status.tone === 'shipping' ? Truck : status.tone === 'attention' ? AlertCircle : status.tone === 'progress' ? Clock : Package;
    const id = order.orderId ?? order._id;
    const href = `/profile/order/${encodeURIComponent(String(id))}`;
    return <article className="wcm-oh-card">
        <header className="wcm-oh-card-head">
            <div className="wcm-oh-order-id"><span className="wcm-oh-order-icon"><Package size={21} strokeWidth={1.6}/></span><div><Link href={href}>Order #{order.orderNumber ?? id}</Link><small>Placed {dateLabel(order.purchaseDate)}</small></div></div>
            <div className="wcm-oh-status-wrap"><span className={`wcm-oh-status ${status.tone}`}><Icon size={15}/>{status.label}</span>{order.orderStatus?.date && <small>Updated {dateLabel(order.orderStatus.date)}</small>}</div>
        </header>
        <div className="wcm-oh-products">
            {lines.length === 0 ? <p className="wcm-oh-no-lines">Open the order to view its items.</p> : (expanded ? lines : lines.slice(0,2)).map(line => <Link className="wcm-oh-product" key={line.key} href={line.href}>
                <OrderThumbnail line={line}/>
                <span className="wcm-oh-product-copy"><strong>{line.name}</strong><small>{line.kind === 'hamper' ? 'Gift hamper · ' : ''}Qty {line.quantity}</small></span>
                <span className="wcm-oh-line-amount">{currency(line.amount)}</span>
            </Link>)}
            {lines.length>2 && <button type="button" className="wcm-oh-expand" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded ? 'Show fewer items' : `Show ${lines.length-2} more ${lines.length-2===1?'item':'items'}`} <ChevronDown size={16} className={expanded?'is-open':''}/></button>}
        </div>
        <footer className="wcm-oh-card-foot"><div className="wcm-oh-total"><small>Order total · {amounts.count} {amounts.count===1?'item':'items'}</small><strong>{currency(amounts.total)}</strong></div><Link className="wcm-oh-primary" href={href}>View order details <ArrowRight size={17}/></Link></footer>
        <details className="wcm-oh-breakdown"><summary>Price breakdown <ChevronDown size={16}/></summary><dl>
            <div><dt>Items subtotal</dt><dd>{currency(amounts.subtotal)}</dd></div>
            {amounts.discount>0 && <div><dt>Discount{order.coupon?.code ? ` (${order.coupon.code})` : ''}</dt><dd>−{currency(amounts.discount)}</dd></div>}
            <div><dt>Delivery</dt><dd>{amounts.freeShipping ? 'Free' : currency(amounts.delivery)}</dd></div>
            {order.isDeliveryChargeRefunded && amounts.refund>0 && <div><dt>Delivery {amounts.refund>=amounts.delivery?'refunded':'partially refunded'}</dt><dd>{currency(amounts.refund)}</dd></div>}
            <div className="wcm-oh-breakdown-total"><dt>Order total</dt><dd>{currency(amounts.total)}</dd></div>
        </dl></details>
    </article>;
}

export default function OrdersCompact({apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000"}: {apiBase?: string}) {
    const [orders,setOrders] = useState<HistoryOrder[]>([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState(false);
    const [page,setPage] = useState(1);
    const [perPage,setPerPage] = useState(10);
    const [total,setTotal] = useState(0);
    const [refresh,setRefresh] = useState(0);
    const [query,setQuery] = useState('');
    const [filtersOpen,setFiltersOpen] = useState(false);
    const [dateFrom,setDateFrom] = useState('');
    const [dateTo,setDateTo] = useState('');
    const [minItems,setMinItems] = useState('');
    const [minTotal,setMinTotal] = useState('');
    useEffect(()=>{
        let mounted=true;
        const controller=new AbortController();
        setLoading(true);setError(false);
        api.get('/sell_order/orders',{params:{page,limit:perPage},signal:controller.signal}).then(res=>{
            if(!mounted)return;
            const json=res.data;
            if(json.ack!==undefined && json.ack!=='success')throw new Error('Order request failed');
            const rows=Array.isArray(json.data)?json.data:Array.isArray(json)?json:[];
            const count=typeof json.totalRecords==='number'?json.totalRecords:rows.length;
            setOrders(rows);setTotal(count);
            if(typeof json.page==='number' && json.page>0 && json.page!==page)setPage(json.page);
            else if(page>Math.max(1,Math.ceil(count/perPage)))setPage(Math.max(1,Math.ceil(count/perPage)));
        }).catch(()=>{if(mounted)setError(true);}).finally(()=>{if(mounted)setLoading(false);});
        return()=>{mounted=false;controller.abort();};
    },[apiBase,page,perPage,refresh]);
    // V59's order endpoint supports pagination only. Filter the loaded page explicitly.
    const filtered = Boolean(query.trim()||dateFrom||dateTo||minItems||minTotal);
    const activeFilters = [dateFrom,dateTo,minItems,minTotal].filter(Boolean).length;
    const clear=()=>{setQuery('');setDateFrom('');setDateTo('');setMinItems('');setMinTotal('');};
    const grouped=useMemo(()=>{
        const q=query.trim().toLowerCase().replace(/^#/, '');
        const map=new Map<string,HistoryOrder[]>();
        for(const order of [...orders].sort((a,b)=>(Date.parse(b.purchaseDate)||0)-(Date.parse(a.purchaseDate)||0))){
            const lines=orderLines(order), amounts=orderAmounts(order,lines), day=dayKey(order.purchaseDate);
            if(q && !String(order.orderNumber??'').toLowerCase().includes(q) && !lines.some(l=>l.name.toLowerCase().includes(q)))continue;
            if((dateFrom&&(!day||day<dateFrom))||(dateTo&&(!day||day>dateTo)))continue;
            if((minItems&&amounts.count<Number(minItems))||(minTotal&&amounts.total<Number(minTotal)))continue;
            const key=dateLabel(order.purchaseDate,true);
            const list=map.get(key)||[];list.push(order);map.set(key,list);
        }
        return [...map.entries()];
    },[orders,query,dateFrom,dateTo,minItems,minTotal]);
    const visible=grouped.reduce((sum,[,rows])=>sum+rows.length,0);
    const pages=Math.max(1,Math.ceil(total/perPage));
    return <section className="wcm-oh" aria-labelledby="wcm-oh-heading">
        <header className="wcm-oh-heading"><div><h1 id="wcm-oh-heading">My orders</h1><p>Track and revisit your purchases.</p></div><Link className="wcm-oh-shop" href="/products">Continue shopping <ArrowRight size={16}/></Link></header>
        <div className="wcm-oh-tools"><div className="wcm-oh-tool-row"><label className="wcm-oh-search"><Search size={19}/><input type="search" aria-label="Search orders on this page" placeholder="Search order number or product" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><X size={17}/></button>}</label><button type="button" className="wcm-oh-secondary" aria-expanded={filtersOpen} aria-controls="wcm-oh-filters" onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={17}/> Filters{activeFilters>0?` (${activeFilters})`:''}</button></div>
        {filtersOpen&&<div id="wcm-oh-filters" className="wcm-oh-filter-grid"><label>From<input type="date" value={dateFrom} max={dateTo||undefined} onChange={e=>setDateFrom(e.target.value)}/></label><label>To<input type="date" value={dateTo} min={dateFrom||undefined} onChange={e=>setDateTo(e.target.value)}/></label><label>Minimum items<input type="number" min="0" step="1" value={minItems} onChange={e=>setMinItems(e.target.value)}/></label><label>Minimum total (₹)<input type="number" min="0" step="0.01" value={minTotal} onChange={e=>setMinTotal(e.target.value)}/></label></div>}
        <div className="wcm-oh-results"><span role="status">{loading?'Loading orders…':error?'Order history unavailable':filtered?`${visible} matches on this page`:total===0?'No orders yet':`${(page-1)*perPage+1}–${Math.min((page-1)*perPage+orders.length,total)} of ${total} orders`}</span><div>{filtered&&<button type="button" className="wcm-oh-clear" onClick={clear}>Clear filters</button>}<label>Per page <select value={perPage} onChange={e=>{setPage(1);setPerPage(Number(e.target.value));}}>{[10,25,50].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div></div><p className="wcm-oh-filter-note">Search and filters apply to the current page.</p></div>
        {loading ? <div className="wcm-oh-loading" role="status" aria-label="Loading order history">{[1,2,3].map(n=><div key={n}><span/><span/><span/></div>)}</div> : error ? <div className="wcm-oh-empty" role="alert"><AlertCircle size={32}/><h3>We couldn't load your orders</h3><p>Please try again in a moment.</p><button className="wcm-oh-primary" onClick={()=>setRefresh(v=>v+1)}><RefreshCw size={16}/> Try again</button></div> : visible===0 ? <div className="wcm-oh-empty"><ShoppingBag size={38} strokeWidth={1.4}/><h3>{filtered?'No matching orders':'Your first handmade find awaits'}</h3><p>{filtered?'Try clearing the filters or moving to another page.':'Your orders will appear here after you place them.'}</p>{filtered?<button className="wcm-oh-primary" onClick={clear}>Clear filters</button>:<Link className="wcm-oh-primary" href="/products">Explore the collection <ArrowRight size={16}/></Link>}</div> : grouped.map(([month,rows])=><section className="wcm-oh-month" key={month}><h3>{month}</h3>{rows.map(order=><OrderCard key={order.orderId??order._id} order={order}/>)}</section>)}
        {!loading&&!error&&total>0&&<nav className="wcm-oh-pages" aria-label="Order history pagination"><button type="button" className="wcm-oh-secondary" disabled={page<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={17}/> Previous</button><span>Page {page} of {pages}</span><button type="button" className="wcm-oh-secondary" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next <ChevronRight size={17}/></button></nav>}
    </section>;
}
