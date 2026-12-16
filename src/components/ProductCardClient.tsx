"use client";
import {trackStep} from "@/lib/storefront";
import { publicImageUrl } from "@/lib/publicImageUrl";

import { useRouter, usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product as ProdType } from "../types/product";
import { ShoppingCart, Check, Heart } from "lucide-react";
import { addToCart, isInCart } from "../lib/cart";
import { hasValidSellPrice } from "@/lib/productPricing";
import favouritesClient from "../lib/favouritesClient";
import dynamic from "next/dynamic";

const ConfirmModal = dynamic(() => import("@/components/ui/ConfirmModal"));

type Product = ProdType;
type Props = { product: Product; initialAdded?: boolean };

const PLACEHOLDER = "/no-image-placeholder.png";

/* -------------------- format helpers (unchanged) -------------------- */
function formatStock(q: unknown): { isInStock: boolean; label: string } {
    if (q === null || q === undefined || q === "")
        return { isInStock: false, label: "Stock unknown" };
    if (typeof q === "number")
        return q > 0
            ? { isInStock: true, label: String(q) }
            : { isInStock: false, label: "0" };
    if (typeof q === "string") {
        const trimmed = q.trim();
        if (/\d+\+$/.test(trimmed)) return { isInStock: true, label: trimmed };
        const parsed = parseInt(trimmed.replace(/\D/g, ""), 10);
        if (!Number.isNaN(parsed))
            return parsed > 0
                ? { isInStock: true, label: trimmed }
                : { isInStock: false, label: trimmed };
        return { isInStock: false, label: "Stock not confirmed" };
    }
    return { isInStock: false, label: "Stock unknown" };
}

function formatPrice(n?: number | string | null) {
    if (n === null || n === undefined) return "";
    const num = typeof n === "string" ? Number(n) : n;
    if (Number.isNaN(num as number)) return String(n);
    return (num as number).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
}

function isGuestInCart(productId: string) {
    const raw = localStorage.getItem("wcm_guest_cart_v1");
    if (!raw) return false;

    try {
        const items = JSON.parse(raw);
        return items.some((i: any) => i.productId === productId);
    } catch {
        return false;
    }
}

/* -------------------- Component -------------------- */

export default function ProductCardClient({
    product,
    initialAdded = false,
}: Props) {
    const router = useRouter();
    const preview = usePathname() === "/homepage-preview";

    const [added, setAdded] = useState<boolean>(initialAdded);
    const [wish, setWish] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [imgError, setImgError] = useState(false);
    const [loadingAdd, setLoadingAdd] = useState(false);
    const [loadingWish, setLoadingWish] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showRemoveFavModal, setShowRemoveFavModal] = useState(false);
    const [errorModal, setErrorModal] = useState<{
        open: boolean;
        message: string;
    }>({ open: false, message: "" });

    // 🔑 Cart sync effect — keeps "Add / Added" correct on Home, Shop & refresh
    useEffect(() => {
        if (preview || typeof window === "undefined") return;

        const syncFromCart = () => {
            try {
                const token = localStorage.getItem("accessToken");

                const inCart = token
                    ? isInCart(String(product._id))
                    : isGuestInCart(String(product._id));
                setAdded(inCart);
            } catch {
                setAdded(false);
            }
        };

        // Initial sync (on mount & refresh)
        syncFromCart();

        // Sync when cart changes anywhere (home / shop / cart page)
        window.addEventListener("cartChanged", syncFromCart);
        window.addEventListener("cartHydrated", syncFromCart);
        window.addEventListener("authChanged", syncFromCart);

        return () => {
            window.removeEventListener("cartChanged", syncFromCart);
            window.removeEventListener("cartHydrated", syncFromCart);
            window.removeEventListener("authChanged", syncFromCart);
        };
    }, [product._id, preview]);

    useEffect(() => {
        setMounted(true);
        if (preview) return;
        // initialize client once
        favouritesClient.init();

        // subscribe to changes
        const onChange = () => {
            try {
                setWish(favouritesClient.isFavourite(String(product._id)));
            } catch {
                // ignore
            }
        };
        favouritesClient.subscribe(onChange);

        // set initial
        setWish(favouritesClient.isFavourite(String(product._id)));

        return () => {
            favouritesClient.unsubscribe(onChange);
        };
    }, [product._id, preview]);

    const imageUrl = useMemo(() => {
        if (imgError) return PLACEHOLDER;
        return publicImageUrl(product.productImage) || PLACEHOLDER;
    }, [product.productImage, imgError]);

    const actualPrice = product.latestSalePrice?.actualPrice;
    const discountedPrice = product.latestSalePrice?.discountedPrice;
    const hasPrice = hasValidSellPrice(product.latestSalePrice);
    const stock = useMemo(
        () => product.isAvailableForSale === false ? {isInStock:false,label:"Unavailable"} : formatStock(product.sellStockQuantity ?? product.sellStockDisplayQuantity),
        [product.sellStockQuantity, product.sellStockDisplayQuantity, product.isAvailableForSale],
    );

    const isOnSale = hasPrice && Number(discountedPrice) < Number(actualPrice);

    const inferredType: "SELL" | "RENT" = useMemo(() => {
        const raw = String(product.sellStockQuantity ?? "");
        const digits = raw.replace(/\D/g, "");
        const q = digits ? parseInt(digits, 10) : NaN;
        if (!Number.isNaN(q) && q > 0) return "SELL";
        return "SELL";
    }, [product.sellStockQuantity]);

    const handleToggleWish = useCallback(
        async (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (loadingWish) return;

            try {
                setLoadingWish(true);

                const res = await favouritesClient.toggle(String(product._id));

                if (!res.success) {
                    if (!res.success) {
                        setErrorModal({
                            open: true,
                            message:
                                res.message || "Could not update favourite.",
                        });
                        return;
                    } else {
                        setErrorModal({
                            open: true,
                            message:
                                res.message || "Could not update favourite.",
                        });
                    }
                    return;
                }

                // update UI from source of truth
                setWish(favouritesClient.isFavourite(String(product._id)));
            } catch (err) {
                console.error("Favourite toggle error", err);
                setErrorModal({
                    open: true,
                    message: "Something went wrong while updating favourites.",
                });
            } finally {
                setLoadingWish(false);
            }
        },
        [product._id, loadingWish],
    );

    const productUrl = product.seoSlug
        ? `/products/${product.seoSlug}`
        : `/products/${product._id}`;

    return (
        <>
            <div className="block h-full min-w-0">
                <article className="boutique-product-card group relative flex h-full min-w-0 flex-col">
                    {/* IMAGE */}
                    <div className="boutique-product-image relative aspect-square w-full overflow-hidden">
                        <Link
                            href={productUrl} prefetch={false}
                            className="absolute inset-0"
                            aria-label={`View ${product.productName}`}
                        >
                            <Image
                                src={imageUrl}
                                alt={product.imageAlt?.trim() || product.productName || "Product"}
                                fill
                                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, (max-width: 1480px) 25vw, 360px"
                                className="wcm-card-photo object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-[1.055] motion-reduce:transform-none"
                                onError={() => setImgError(true)}
                            />
                        </Link>

                        {isOnSale && (
                            <span className="wcm-card-offer pointer-events-none absolute left-2 top-2 rounded-full bg-[#fff0e0] px-2.5 py-1.5 text-[10px] font-extrabold text-[#99501c] shadow-sm sm:left-3 sm:top-3 sm:text-xs">
                                Special price
                            </span>
                        )}
                        {/* Wishlist */}
                        <button
                            aria-pressed={wish}
                            aria-label={
                                wish
                                    ? `Remove ${product.productName} from favourites`
                                    : `Save ${product.productName} to favourites`
                            }
                            onClick={handleToggleWish}
                            disabled={loadingWish}
                            className={`wcm-card-favourite absolute top-2 right-2 sm:top-3 sm:right-3 z-10 grid min-h-10 min-w-10 place-items-center rounded-full shadow-sm transition duration-200 hover:scale-105
                                ${
                                    wish
                                        ? "bg-rose-500 text-white"
                                        : "bg-white hover:bg-gray-100 text-slate-600"
                                }
                                `}
                        >
                            <Heart
                                size={16}
                                fill={wish ? "currentColor" : "none"}
                            />
                        </button>
                    </div>

                    {/* CONTENT */}
                    <div className="boutique-product-info flex min-w-0 flex-1 flex-col">
                        <p className="wcm-card-category mb-1.5 truncate text-[10px] font-bold uppercase tracking-[.12em] text-[#788b91] sm:text-[11px]">
                            {product.categoryPublicName ||
                                product.categoryName ||
                                "Handmade with care"}
                        </p>
                        {/* PRODUCT NAME */}
                        <h3
                            className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-[#173b4a] sm:text-base"
                            title={product.productName}
                        >
                            <Link
                                href={productUrl} prefetch={false}
                                className="transition-colors hover:text-[#ce3b49]"
                            >
                                {product.productName}
                            </Link>
                        </h3>

                        {/* PRICE */}
                        <div className="wcm-card-price mt-2 flex min-h-8 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            {hasPrice ? (
                                <>
                                    <span className="text-lg font-extrabold tracking-tight text-[#065975] sm:text-xl">
                                        ₹{formatPrice(discountedPrice)}
                                    </span>

                                    {isOnSale && (
                                        <span className="text-sm text-slate-400 line-through">
                                            ₹{formatPrice(actualPrice)}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <span className="text-sm text-slate-500">
                                    Price not available
                                </span>
                            )}
                        </div>

                        {/* ADD TO CART */}
                        <div className="wcm-card-action mt-auto pt-2">
                            {stock.isInStock && hasPrice && !added ? (
                                <button
                                    onClick={async (ev) => {
                                        ev.preventDefault();
                                        ev.stopPropagation();

                                        if (added || loadingAdd || !hasPrice || !stock.isInStock) return;

                                        setLoadingAdd(true);

                                        try {
                                            const token =
                                                typeof window !== "undefined"
                                                    ? localStorage.getItem(
                                                          "accessToken",
                                                      )
                                                    : null;

                                            // USER LOGGED IN → SERVER CART
                                            if (token) {
                                                const result = await addToCart(
                                                    String(product._id),
                                                    1,
                                                    inferredType,
                                                );

                                                if (result?.success) {
                                                    setAdded(true);
                                                    trackStep("add_to_cart",{currency:"INR",items:[{item_id:product._id,quantity:1}]});
                                                    window.dispatchEvent(
                                                        new Event(
                                                            "cartChanged",
                                                        ),
                                                    );
                                                } else {
                                                    setErrorModal({open:true,message:"Could not add this item to your bag. Please try again."});
                                                }
                                            } else {
                                                // GUEST USER → LOCAL STORAGE CART
                                                const key = "wcm_guest_cart_v1";

                                                let existing: any[] = [];

                                                try {
                                                    existing = JSON.parse(
                                                        localStorage.getItem(
                                                            key,
                                                        ) || "[]",
                                                    );
                                                } catch {
                                                    existing = [];
                                                }

                                                const existingItem =
                                                    existing.find(
                                                        (i: any) =>
                                                            String(
                                                                i.productId,
                                                            ) ===
                                                            String(product._id),
                                                    );

                                                if (existingItem) {
                                                    existingItem.quantity += 1;
                                                } else {
                                                    existing.push({
                                                        productId: String(
                                                            product._id,
                                                        ),
                                                        quantity: 1,
                                                        type: inferredType,
                                                    });
                                                }

                                                localStorage.setItem(
                                                    key,
                                                    JSON.stringify(existing),
                                                );

                                                setAdded(true);
                                                    trackStep("add_to_cart",{currency:"INR",items:[{item_id:product._id,quantity:1}]});

                                                window.dispatchEvent(
                                                    new Event("cartChanged"),
                                                );
                                            }
                                        } catch (err) {
                                            console.error(err);

                                            setErrorModal({
                                                open: true,
                                                message:
                                                    "Something went wrong.",
                                            });
                                        } finally {
                                            setLoadingAdd(false);
                                        }
                                    }}
                                    disabled={loadingAdd}
                                    className="boutique-card-cta site-button-primary w-full !min-h-11 !px-2"
                                >
                                    {loadingAdd ? (
                                        "Adding…"
                                    ) : (
                                        <>
                                            <ShoppingCart size={16} />
                                            Add to bag
                                        </>
                                    )}
                                </button>
                            ) : added ? (
                                <button
                                    onClick={(ev) => {
                                        ev.preventDefault();
                                        ev.stopPropagation();
                                        router.push("/cart");
                                    }}
                                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#e9f4e9] px-2 py-2 text-xs font-bold text-[#065975] transition-colors hover:bg-[#d6ebdc] sm:text-sm"
                                >
                                    <Check size={16} />
                                    View bag
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="flex min-h-11 w-full items-center justify-center rounded-xl border border-[#e5e9e2] bg-[#f4f5f2] px-2 text-xs font-bold text-[#94a096] sm:text-sm"
                                >
                                    {!hasPrice ? "Price unavailable" : "Currently unavailable"}
                                </button>
                            )}
                        </div>

                        {/* STOCK */}
                        <div className="wcm-card-stock mt-2 text-[11px] sm:text-xs">
                            {stock.isInStock ? (
                                <span className="inline-flex items-center gap-1 text-[#5b8b6a] font-medium">
                                    ● In stock
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-[#a56a61] font-medium">
                                    Out of stock
                                </span>
                            )}
                        </div>
                    </div>
                </article>
            </div>

            {showLoginModal && <ConfirmModal
                open={showLoginModal}
                title="Login required"
                description="Please log in to manage your favourites."
                confirmLabel="Go to Login"
                cancelLabel="Cancel"
                onConfirm={() => {
                    setShowLoginModal(false);
                    window.location.href = "/login";
                }}
                onCancel={() => setShowLoginModal(false)}
            />}

            {showRemoveFavModal && <ConfirmModal
                open={showRemoveFavModal}
                title="Remove from favourites?"
                description="This product will be removed from your favourites."
                confirmLabel="Remove"
                cancelLabel="Keep"
                loading={loadingWish}
                onCancel={() => setShowRemoveFavModal(false)}
                onConfirm={async () => {
                    try {
                        setLoadingWish(true);
                        await favouritesClient.toggle(String(product._id));
                        setWish(false);
                    } finally {
                        setLoadingWish(false);
                        setShowRemoveFavModal(false);
                    }
                }}
            />}

            {errorModal.open && <ConfirmModal
                open={errorModal.open}
                title="Unable to complete the request"
                description={errorModal.message || "Please try again."}
                confirmLabel="OK"
                cancelLabel="Close"
                onConfirm={() => setErrorModal({ open: false, message: "" })}
                onCancel={() => {
                    setErrorModal({ open: false, message: "" });
                }}
            />}
        </>
    );
}