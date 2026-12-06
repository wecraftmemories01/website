"use client";
import {DeliveryQuote,ShoppingHelp,TrustStrip,VerifiedReviews,RecentlyViewed} from "@/components/StorefrontTrust";
import {trackStep} from "@/lib/storefront";
import { publicImageUrl } from "@/lib/publicImageUrl";

import React, { useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { plainTextFromHtml } from "@/lib/hamperDisplay";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Check, Heart, Maximize2, ShoppingBag, Truck, PackageCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { addToCart, isInCart } from "../lib/cart";
import { hasValidSellPrice } from "@/lib/productPricing";
import favouritesClient from "../lib/favouritesClient";
import ShareMenu from "@/components/ui/ShareMenu";
import ProductRecommendations from "@/components/ProductRecommendations";

/* ---------------- Types ---------------- */
type SalePrice = { discountedPrice?: number; actualPrice?: number };
type ProductAttribute = {
    attributeId: string;
    attributePublicName: string;
    value: string;
    showOnWeb?: boolean;
};
type ProductImage = { imageId?: string; imagePath?: string; title?: string };

type Product = {
    _id: string;
    productName: string;
    seoSlug?: string;
    productImage?: string;
    imageAlt?: string;
    shortDescription?: string;
    longDescription?: string;
    isAvailableForSale?: boolean;
    sellStockQuantity?:
        string | number | { quantity?: number; qty?: number } | null;
    sellStockDisplayQuantity?: string | number | null;
    productAttributes?: ProductAttribute[];
    productImages?: ProductImage[];
    salePrice?: SalePrice | null;
};

/* ---------- Utilities ---------- */
function formatINR(value?: number | null) {
    if (value == null || Number.isNaN(value)) return "-";
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(value);
    } catch {
        return `₹${value}`;
    }
}

/** Robust parser for different backend shapes */
function parseStockValue(raw: Product["sellStockQuantity"]): number {
    if (raw == null) return 0;

    if (typeof raw === "number") {
        if (Number.isFinite(raw)) return Math.max(0, Math.floor(raw));
        return 0;
    }

    if (typeof raw === "object") {
        const maybeQty =
            (raw as any).quantity ??
            (raw as any).qty ??
            (raw as any).stock ??
            null;
        if (typeof maybeQty === "number" && Number.isFinite(maybeQty))
            return Math.max(0, Math.floor(maybeQty));
        if (typeof maybeQty === "string") {
            const digits = maybeQty.match(/-?\d+(\.\d+)?/);
            if (digits) return Math.max(0, Math.floor(Number(digits[0])));
        }
        return 0;
    }

    if (typeof raw === "string") {
        const trimmed = raw.trim();
        const direct = Number(trimmed);
        if (!Number.isNaN(direct) && Number.isFinite(direct))
            return Math.max(0, Math.floor(direct));
        const match = trimmed.match(/-?\d+(\.\d+)?/);
        if (match) {
            const n = Number(match[0]);
            if (!Number.isNaN(n) && Number.isFinite(n))
                return Math.max(0, Math.floor(n));
        }
        return 0;
    }

    return 0;
}

export default function ProductClient({ product, initialRecommendations }: { product: Product; initialRecommendations?: import("@/types/product").Product[] }) {
    const router = useRouter();
    const addingRef = React.useRef(false);

    const {
        _id,
        productName,
        shortDescription,
        longDescription,
        isAvailableForSale,
        sellStockQuantity,
        productAttributes = [],
        productImages = [],
        salePrice,
    } = product;

    // Put primary (product.productImage) first so display image is shown immediately
    function normalizeImage(src: unknown): string | null {
        return typeof src === "string" ? publicImageUrl(src) : null;
    }

    const primaryImage = normalizeImage(product.productImage);

    const images = Array.from(new Set([primaryImage, ...(productImages || []).map(p => normalizeImage(p.imagePath ?? p.imageId))].filter((src): src is string => Boolean(src))));
    const [selectedIndex, setSelectedIndex] = useState(0);
    const currentIndex = Math.min(selectedIndex, Math.max(0, images.length - 1));
    const selectedImage = images[currentIndex] || null;
    const imageAlt = selectedImage === primaryImage ? product.imageAlt?.trim() || productName : productImages.find(p => normalizeImage(p.imagePath ?? p.imageId) === selectedImage)?.title?.trim() || `${productName} — view ${currentIndex+1}`;
    const dialogRef = React.useRef<HTMLDialogElement>(null);
    const actionsRef = React.useRef<HTMLDivElement>(null);
    const [showDock, setShowDock] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    function movePhoto(delta: number) {
        if (images.length > 1) setSelectedIndex((currentIndex + delta + images.length) % images.length);
    }
    useEffect(() => {
        const el = actionsRef.current;
        if (!el || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(([entry]) => {
            // Only after the purchase controls have scrolled past the top, not while below the fold.
            setShowDock(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
        }, {rootMargin: '-120px 0px 0px 0px'});
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (!lightboxOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, [lightboxOpen]);

    const [quantity, setQuantity] = useState<number>(1);
    const [cartState, setCartState] = useState<
        "unknown" | "added" | "not_added"
    >("unknown");
    const [toast, setToast] = useState<string | null>(null);
    const [adding, setAdding] = useState(false); // indicates API call in progress
    const [isFavourite, setIsFavourite] = useState(false);
    const [favLoading, setFavLoading] = useState(false);
    const [unitSystem, setUnitSystem] = useState<"metric" | "converted">(
        "metric",
    );
    const visibleProductAttributes = useMemo(() => {
        return (productAttributes || []).filter(
            (attr) => attr.showOnWeb !== false,
        );
    }, [productAttributes]);

    const [sanitizedHTML, setSanitizedHTML] = useState<string|null>(null);
    useEffect(() => {
        setSanitizedHTML(typeof longDescription === "string" ? DOMPurify.sanitize(longDescription) : "");
    }, [longDescription]);

    useEffect(() => {
        const saved = localStorage.getItem("wc_units");
        if (saved === "metric" || saved === "converted") {
            setUnitSystem(saved);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("wc_units", unitSystem);
    }, [unitSystem]);

    const stockNumber = parseStockValue(sellStockQuantity);
    const hasPrice = hasValidSellPrice(salePrice);
    const priceDisplay = hasPrice ? Number(salePrice!.discountedPrice) : null;
    const isOutOfStock = stockNumber === 0 || !isAvailableForSale;
    const cannotPurchase = isOutOfStock || !hasPrice;
    const availabilityLabel = isOutOfStock ? "Out of stock" : !hasPrice ? "Price not available" : "In stock";

    useEffect(() => { trackStep("view_item", {currency:"INR",items:[{item_id:_id,item_name:productName,price:priceDisplay}]}); }, [_id,productName,priceDisplay]);

    // infer SELL or RENT for addToCart helper (similar to ProductCardClient)
    const inferredType: "SELL" | "RENT" = useMemo(() => {
        const raw = String(sellStockQuantity ?? "");
        const digits = raw.replace(/\D/g, "");
        const q = digits ? parseInt(digits, 10) : NaN;
        if (!Number.isNaN(q) && q > 0) return "SELL";
        return "SELL";
    }, [sellStockQuantity]);

    useEffect(() => {
        if (cartState === "not_added" && quantity > stockNumber) {
            setQuantity(stockNumber || 1);
        }
    }, [sellStockQuantity, stockNumber, _id, cartState]);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 1400);
        return () => clearTimeout(t);
    }, [toast]);

    function handleQuantity(delta: number) {
        setQuantity((q) => {
            const next = q + delta;
            if (next < 1) return 1;
            if (stockNumber && next > stockNumber) return stockNumber;
            return next;
        });
    }

    useEffect(() => {
        const client = favouritesClient;

        let mounted = true;

        const update = () => {
            if (!mounted) return;

            try {
                const fav = client.isFavourite(String(_id));
                setIsFavourite(!!fav);
            } catch {
                setIsFavourite(false);
            }
        };

        // SAFE async call
        client
            .refreshFromServerIfAuthorized?.()
            .then(() => {
                if (mounted) update();
            })
            .catch(() => {
                // prevent crash / loop
            });

        client.subscribe(update);
        update();

        return () => {
            mounted = false;
            client.unsubscribe(update);
        };
    }, [_id]);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const syncFromCart = () => {
            try {
                const token = localStorage.getItem("accessToken");

                // ================= LOGGED IN =================
                if (token) {
                    const inCart = isInCart(String(_id));
                    setCartState(inCart ? "added" : "not_added");
                    return;
                }

                // ================= GUEST CART =================
                const raw = localStorage.getItem("wcm_guest_cart_v1");

                if (raw) {
                    try {
                        const items = JSON.parse(raw);

                        const found = items.find(
                            (i: any) => String(i.productId) === String(_id),
                        );

                        if (found) {
                            setQuantity(found.quantity || 1);
                            setCartState("added");
                            return;
                        }
                    } catch {}
                }

                setCartState("not_added");
            } catch (err) {
                console.warn("Cart sync failed", err);
                setCartState("not_added");
            }
        };

        // initial
        syncFromCart();

        // listen for global updates
        window.addEventListener("cartChanged", syncFromCart);
        window.addEventListener("cartHydrated", syncFromCart);
        window.addEventListener("authChanged", syncFromCart);

        return () => {
            window.removeEventListener("cartChanged", syncFromCart);
            window.removeEventListener("cartHydrated", syncFromCart);
            window.removeEventListener("authChanged", syncFromCart);
        };
    }, [_id]);

    // Do not silently discard other cart lines or skip a hamper's gift-message review.
    async function proceedBuyNow() {
        try {
            const token=localStorage.getItem('accessToken');
            if(!token){
                const rows=JSON.parse(localStorage.getItem('wcm_guest_cart_v1')||'[]');
                if(Array.isArray(rows)&&rows.length===1&&String(rows[0].productId)===String(_id)&&Number(rows[0].quantity)>0){router.push('/guest_checkout');return;}
            }else{
                const base=(process.env.NEXT_PUBLIC_API_BASE||'').replace(/\/+$/,'');
                const r=await fetch(`${base}/cart`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
                if(r.ok){const data=await r.json();const cart=Array.isArray(data.cartData)?data.cartData[0]:data.cartData;
                    const lines=cart?.sellItems||[];
                    if(data.ack==='success'&&lines.length===1&&String(lines[0].productId)===String(_id)&&lines[0].inUse!==false&&!(cart?.sellHamperItems||[]).length&&!(cart?.rentItems||[]).length){router.push('/checkout');return;}
                }
            }
        }catch{/* fall back to reviewed cart */}
        router.push('/cart');
    }

    // ===== add to cart using shared helper OR fallback to raw fetch =====
    async function handleAddToCart(buyNow = false) {
        if (cannotPurchase) {
            setToast(isOutOfStock ? "Cannot add — out of stock" : "Price not available for this product");
            return;
        }

        if (addingRef.current) return;

        addingRef.current = true;
        setAdding(true);

        try {
            const token = localStorage.getItem("accessToken");

            // ================= LOGGED IN =================
            if (token) {
                const result = await addToCart(
                    String(_id),
                    quantity,
                    inferredType,
                );

                if (result?.success) {
                    setCartState("added");
                    setToast("Added to cart");
                    trackStep("add_to_cart", {currency:"INR",items:[{item_id:_id,item_name:productName,quantity,price:priceDisplay}]});
                    if(buyNow) void proceedBuyNow();
                    window.dispatchEvent(new Event("cartChanged"));
                    return;
                }

                setToast(result?.message || "Failed to add to cart");
                return;
            }

            // ================= GUEST CART =================
            const key = "wcm_guest_cart_v1";

            let existing: any[] = [];

            try {
                existing = JSON.parse(localStorage.getItem(key) || "[]");
            } catch {
                existing = [];
            }

            const existingItem = existing.find(
                (i: any) => String(i.productId) === String(_id),
            );

            if (existingItem) {
                existingItem.quantity = Math.min(
                    existingItem.quantity + quantity,
                    stockNumber || existingItem.quantity + quantity,
                );
            } else {
                existing.push({
                    productId: String(_id),
                    quantity,
                    type: inferredType,
                });
            }

            localStorage.setItem(key, JSON.stringify(existing));

            setCartState("added");
            setToast("Added to cart");
                    trackStep("add_to_cart", {currency:"INR",items:[{item_id:_id,item_name:productName,quantity,price:priceDisplay}]});
                    if(buyNow) void proceedBuyNow();

            window.dispatchEvent(new Event("cartChanged"));
        } catch (err) {
            console.error("Add to cart error:", err);
            setToast("Something went wrong");
        } finally {
            addingRef.current = false;
            setAdding(false);
        }
    }

    async function toggleFavourite() {
        if (favLoading) return;

        const prev = isFavourite;

        // optimistic UI
        setIsFavourite(!prev);
        setFavLoading(true);

        try {
            const res = await favouritesClient.toggle(String(_id));

            if (!res.success) {
                setIsFavourite(prev); // rollback
                setToast(res.message || "Failed");
                return;
            }

            setToast(!prev ? "Added to favourites" : "Removed from favourites");
        } catch {
            setIsFavourite(prev);
            setToast("Something went wrong");
        } finally {
            setFavLoading(false);
        }
    }

    /** Gms to Kg and Cms to Inch */
    function formatNumber(n: number, decimals = 2) {
        return Number.isFinite(n)
            ? n.toFixed(decimals).replace(/\.00$/, "")
            : "";
    }

    function toKg(grams: number) {
        return grams / 1000;
    }

    function toInches(cm: number) {
        return cm / 2.54;
    }

    const originalPrice = Number(salePrice?.actualPrice);
    const onSale = priceDisplay != null && typeof originalPrice === 'number' && Number.isFinite(originalPrice) && originalPrice > priceDisplay;
    const discount = onSale ? Math.floor((1 - priceDisplay! / originalPrice!) * 100) : 0;
    const purchaseDisabled = cannotPurchase || adding || cartState === 'unknown';
    const addLabel = adding ? 'Adding…' : cannotPurchase ? availabilityLabel : cartState === 'unknown' ? 'Checking bag…' : cartState === 'added' ? 'View bag' : 'Add to bag';
    const addAction = () => cartState === 'added' ? router.push('/cart') : void handleAddToCart();
    const buyAction = () => cartState === 'added' ? void proceedBuyNow() : void handleAddToCart(true);
    const productPath = `/products/${encodeURIComponent(product.seoSlug || _id)}`;

    return (
        <div className="boutique-detail wcm-pdp wcm-pdp-v2">
            <nav className="wcm-pdp-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={14}/><Link href="/products">Shop</Link><ChevronRight size={14}/><span aria-current="page">{productName}</span></nav>
            <div className="wcm-pdp-main">
                <header className="wcm-pdp-intro">
                    <div className="wcm-pdp-title-row">
                        <span className="wcm-pdp-made"><Heart size={14}/> Handmade with care</span>
                        <div className="wcm-pdp-tools">
                            <button type="button" aria-label={isFavourite?'Remove from favourites':'Save to favourites'} aria-pressed={isFavourite} disabled={favLoading} onClick={toggleFavourite}><Heart size={20} fill={isFavourite?'currentColor':'none'}/></button>
                            <ShareMenu kind="product" title={productName} path={productPath}/>
                        </div>
                    </div>
                    <h1>{productName || 'Product'}</h1>
                    <div className="wcm-pdp-price-line">
                        <div className="wcm-pdp-price"><strong>{priceDisplay!=null?formatINR(priceDisplay):'Price unavailable'}</strong>{onSale&&<><del>{formatINR(originalPrice)}</del>{discount>0&&<span>Save {discount}%</span>}</>}</div>
                        <div className="wcm-pdp-stock" data-available={!cannotPurchase}><span aria-hidden="true"/>{availabilityLabel}{!cannotPurchase&&stockNumber>0&&stockNumber<=5&&<small>· {stockNumber} left</small>}</div>
                    </div>
                    <a className="wcm-pdp-review-link" href="#product-reviews">Customer reviews <ChevronRight size={14}/></a>
                </header>
                <section className="wcm-pdp-gallery" data-multiple={images.length>1} aria-label="Product photographs">
                    <div className="wcm-pdp-photo">
                        {selectedImage ? <button className="wcm-pdp-enlarge" type="button" aria-label={`Enlarge ${productName} photo ${currentIndex + 1}`} onClick={()=>{if(dialogRef.current){dialogRef.current.showModal();setLightboxOpen(true);}}}>
                            <Image src={selectedImage} alt={imageAlt} fill priority={currentIndex===0} sizes="(max-width: 767px) 94vw, (max-width: 1100px) 48vw, 620px" className="object-contain"/>
                            <span className="wcm-pdp-zoom"><Maximize2 size={17}/> <span>Zoom</span></span>
                        </button> : <Image src="/no-image-placeholder.png" alt="Product photograph unavailable" fill sizes="(max-width: 767px) 94vw, 50vw" className="object-contain"/>}
                        {images.length>1&&<><button type="button" className="wcm-pdp-photo-prev" aria-label="Previous photo" onClick={()=>movePhoto(-1)}><ChevronLeft size={22}/></button><button type="button" className="wcm-pdp-photo-next" aria-label="Next photo" onClick={()=>movePhoto(1)}><ChevronRight size={22}/></button><span className="wcm-pdp-photo-count" aria-live="polite">{currentIndex+1} / {images.length}</span></>}
                    </div>
                    {images.length>1&&<div className="wcm-pdp-thumbs" role="group" aria-label="Choose a product photograph">{images.map((src,i)=><button key={src} type="button" aria-pressed={currentIndex===i} aria-label={`View photo ${i+1}`} onClick={()=>setSelectedIndex(i)}><Image src={src} alt="" fill sizes="88px" className="object-contain"/></button>)}</div>}

                </section>
                <section className="wcm-pdp-buy" aria-label="Product information and purchase">
                    {shortDescription&&<p className="wcm-pdp-description">{shortDescription}</p>}
                    <div className="wcm-pdp-purchase">
                        {!cannotPurchase&&<div className="wcm-pdp-quantity-row"><div><strong>Quantity</strong>{cartState==='added'&&<small>Edit quantity in your bag</small>}</div><div className="wcm-pdp-stepper"><button type="button" aria-label="Decrease quantity" disabled={quantity<=1||cartState!=='not_added'||adding} onClick={()=>handleQuantity(-1)}>−</button><span aria-live="polite">{quantity}</span><button type="button" aria-label="Increase quantity" disabled={quantity>=stockNumber||cartState!=='not_added'||adding} onClick={()=>handleQuantity(1)}>+</button></div></div>}
                        <div className="wcm-pdp-action-observer" ref={actionsRef}><div className="wcm-pdp-actions"><button type="button" className="site-button-primary" disabled={purchaseDisabled} onClick={addAction}><ShoppingBag size={19}/>{addLabel}</button><button type="button" className="site-button-outline" disabled={purchaseDisabled} onClick={buyAction}>Buy now <ArrowRight size={18}/></button></div></div>
                        {!cannotPurchase&&<p className="wcm-pdp-checkout-note"><Check size={15}/> Secure checkout · No account required</p>}
                    </div>
                    {!cannotPurchase&&<div className="wcm-pdp-delivery"><div className="wcm-pdp-delivery-heading"><Truck size={21}/><div><strong>Delivery to your doorstep</strong></div></div><DeliveryQuote items={[{productId:_id,quantity}]}/></div>}
                    <div className="wcm-pdp-help"><ShoppingHelp productName={productName} productUrl={`https://wecraftmemories.com${productPath}`}/></div>
                </section>
            </div>
            <div className="wcm-pdp-confidence"><TrustStrip/></div>
            <nav className="wcm-pdp-jump" aria-label="Explore this product">
                <a href="#product-information">Product details</a><a href="#product-reviews">Customer reviews</a><Link href="/products">Continue shopping</Link>
            </nav>
            <section className="wcm-pdp-information" id="product-information" aria-label="More about this product" >
                <div className="wcm-pdp-about"><span className="boutique-kicker">GET TO KNOW YOUR GIFT</span><h2>Product details</h2>{longDescription?(sanitizedHTML===null?<p className="wcm-pdp-long whitespace-pre-line">{plainTextFromHtml(longDescription)}</p>:<div className="prose max-w-none wcm-pdp-long" dangerouslySetInnerHTML={{__html:sanitizedHTML}}/>):null}<div className="wcm-pdp-policy-list"><details><summary><Truck size={19}/> Shipping &amp; delivery</summary><p>Delivery charges and timing are confirmed for your address at checkout. <Link href="/shipping">Read our shipping policy.</Link></p></details><details><summary><PackageCheck size={19}/> Returns &amp; refunds</summary><p>Check the applicable conditions before ordering. <Link href="/returns">Read our returns policy.</Link></p></details></div></div>
                <div className="wcm-pdp-specs"><h3>Product specifications</h3>{visibleProductAttributes.length>0?<><div className="wcm-pdp-units" role="group" aria-label="Measurement units"><button type="button" aria-pressed={unitSystem==='metric'} onClick={()=>setUnitSystem('metric')}>g / cm</button><button type="button" aria-pressed={unitSystem==='converted'} onClick={()=>setUnitSystem('converted')}>kg / in</button></div><dl>{visibleProductAttributes.map((attr,i)=>{const name=attr.attributePublicName;const rawValue=parseFloat(attr.value);let value=attr.value;if(Number.isFinite(rawValue)){if(name==='Weight')value=unitSystem==='metric'?`${formatNumber(rawValue,0)} g`:`${formatNumber(toKg(rawValue))} kg`;if(['Width','Length','Height'].includes(name))value=unitSystem==='metric'?`${formatNumber(rawValue)} cm`:`${formatNumber(toInches(rawValue))} in`;}return <div key={`${attr.attributeId}-${i}`}><dt>{name}</dt><dd>{value}</dd></div>;})}</dl></>:<p>Additional specifications are not listed.</p>}
                </div>
            </section>
            <VerifiedReviews productId={_id}/>
            <section className="wcm-pdp-related" id="product-recommendations"><ProductRecommendations context="product" productId={_id} initial={initialRecommendations}/></section>
            <RecentlyViewed id={_id} name={productName} slug={product.seoSlug} image={images[0] || null} images={images}/>
            <dialog ref={dialogRef} className="wcm-pdp-lightbox" aria-label="Enlarged product photographs" onClose={()=>setLightboxOpen(false)} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}} onKeyDown={e=>{if(e.key==='ArrowLeft')movePhoto(-1);if(e.key==='ArrowRight')movePhoto(1);}}>
                <div className="wcm-pdp-lightbox-inner"><button className="wcm-pdp-lightbox-close" type="button" aria-label="Close photo viewer" onClick={()=>dialogRef.current?.close()}><X size={24}/></button>{selectedImage&&lightboxOpen&&<Image src={selectedImage} alt={imageAlt} fill sizes="95vw" className="object-contain"/>}{images.length>1&&<><button type="button" className="wcm-pdp-photo-prev" aria-label="Previous photo" onClick={()=>movePhoto(-1)}><ChevronLeft size={24}/></button><button type="button" className="wcm-pdp-photo-next" aria-label="Next photo" onClick={()=>movePhoto(1)}><ChevronRight size={24}/></button><span className="wcm-pdp-photo-count">{currentIndex+1} / {images.length}</span></>}</div>
            </dialog>
            {showDock&&!lightboxOpen&&!cannotPurchase&&<div className="wcm-pdp-dock" role="region" aria-label="Quick purchase"><div><span>{priceDisplay!=null?formatINR(priceDisplay):'Price unavailable'}</span><small>{productName}</small></div><button type="button" className="site-button-primary" disabled={purchaseDisabled} onClick={addAction}><ShoppingBag size={17}/>{addLabel}</button><button type="button" className="site-button-outline" disabled={purchaseDisabled} onClick={buyAction}>Buy now</button></div>}
            {toast&&<div className="wcm-pdp-toast" role="status">{toast}</div>}
        </div>
    );
}
