"use client";

import { FormEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
    ArrowRight,
    Heart,
    MapPin,
    Menu,
    Search,
    ShoppingBag,
    UserRound,
    X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { fetchCartCountUtil } from "@/lib/cartCount";
import { getStoredAccessToken, logout } from "@/lib/auth";
import DeliveryPincodeInput from "@/components/DeliveryPincodeInput";

interface HeaderProps {
    containerClass?: string;
    headerHeight?: string;
}
const links = [
    { label: "Home", href: "/" },
    { label: "Shop all", href: "/products" },
    { label: "Collections", href: "/collections" },
    { label: "Gift hampers", href: "/hampers" },
    { label: "Our stalls", href: "/stalls" },
    { label: "Journal", href: "/journal" },
    { label: "Contact", href: "/contact" },
    { label: "Track order", href: "/track-order" },
];

export default function Header({
    containerClass = "w-full max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-12",
}: HeaderProps) {
    const router = useRouter();
    const routePath = usePathname();
    const preview = routePath === "/homepage-preview";
    const pathname = preview ? "/" : routePath;
    const searchId = useId();
    const reduceMotion = useReducedMotion();
    const drawerRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const cartCountRequestRef = useRef(0);
    const [collectionLinks,setCollectionLinks]=useState<{name:string;slug:string}[]>([]);
    const navigationRequest = useRef<AbortController | null>(null);
    const navigationLoadedAt = useRef(0);
    const loadCollectionNavigation = useCallback(() => {
        // Only navigation metadata is retained briefly in this mounted header, never prices or stock.
        if (navigationRequest.current || Date.now() - navigationLoadedAt.current < 30_000) return;
        const base = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/+$/, "");
        if (!base) return;
        const controller = new AbortController();
        navigationRequest.current = controller;
        fetch(`${base}/collections?navigation=1`, {signal:controller.signal,cache:"no-store"})
            .then(r => r.ok ? r.json() : null)
            .then(r => { if (!controller.signal.aborted && Array.isArray(r?.data)) {
                setCollectionLinks(r.data.filter((c:{navigation:boolean}) => c.navigation).slice(0,12));
                navigationLoadedAt.current = Date.now();
            }})
            .catch(() => {})
            .finally(() => { if (navigationRequest.current === controller) navigationRequest.current = null; });
    }, []);
    useEffect(() => () => { navigationRequest.current?.abort(); navigationRequest.current = null; }, []);
    const [menuOpen, setMenuOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [cartCount, setCartCount] = useState(0);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (preview) return;
        setReady(true);
        let active = true;
        const sync = () => {
            const requestId = ++cartCountRequestRef.current;
            setIsAuthenticated(Boolean(getStoredAccessToken()));
            setCartCount(Number(localStorage.getItem("cartCount") || 0));
            void fetchCartCountUtil().then((count) => {
                // Older requests must not restore a stale badge after the cart changes.
                if (active && requestId === cartCountRequestRef.current) {
                    setCartCount(count);
                    // Product cards can update without another cartChanged-triggered GET.
                    window.dispatchEvent(new Event("cartHydrated"));
                }
            });
        };
        sync();
        window.addEventListener("cartChanged", sync);
        window.addEventListener("authChanged", sync);
        window.addEventListener("storage", sync);
        return () => {
            active = false;
            window.removeEventListener("cartChanged", sync);
            window.removeEventListener("authChanged", sync);
            window.removeEventListener("storage", sync);
        };
    }, [preview]);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);
    useEffect(() => {
        if (!menuOpen) return;
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const focusable = () => Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])') || []);
        focusable()[0]?.focus();
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
            if (event.key === "Tab") {
                const nodes = focusable();
                const first = nodes[0], last = nodes[nodes.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
            }
        };
        window.addEventListener("keydown", escape);
        return () => {
            document.body.style.overflow = oldOverflow;
            window.removeEventListener("keydown", escape);
            menuButtonRef.current?.focus();
        };
    }, [menuOpen]);
    // Close an open mobile drawer when resizing into desktop navigation.
    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 1100px)");
        const onBreakpointChange = () => {
            if (desktop.matches) setMenuOpen(false);
        };
        desktop.addEventListener("change", onBreakpointChange);
        return () => desktop.removeEventListener("change", onBreakpointChange);
    }, []);

    function doSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.push(
            query.trim()
                ? `/products?q=${encodeURIComponent(query.trim())}`
                : "/products",
        );
        setMenuOpen(false);
    }

    const navLink = (label: string, href: string, mobile = false) => (
        <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            aria-current={
                pathname === href ||
                (href !== "/" && pathname.startsWith(href + "/"))
                    ? "page"
                    : undefined
            }
            className={`${mobile ? "flex items-center justify-between rounded-2xl px-4 py-4 text-base" : "boutique-nav-link px-3 py-2.5 text-sm"} font-semibold transition-colors rounded-xl ${pathname === href || (href !== "/" && pathname.startsWith(href + "/")) ? "bg-[#e3f5f8] text-[#086c87]" : "text-slate-700 hover:text-[#086c87] hover:bg-[#eef9fa]"}`}
        >
            {label}
            {mobile && <ArrowRight size={17} aria-hidden />}
        </Link>
    );

    return (
        <>
            <div className="boutique-announcement"><Heart size={13} fill="currentColor" aria-hidden="true"/><span>Handmade happiness, delivered with care.</span><Link href="/shipping">Shipping & delivery <ArrowRight size={13}/></Link></div>
            <header className="wcm-header boutique-header sticky top-0 z-50 bg-white">
                <div className={`${containerClass} boutique-header-inner`}>
                    <div className="boutique-header-row">
                        <div className="boutique-menu-toggle min-[1100px]:hidden"><button ref={menuButtonRef} type="button" className="site-icon-button" aria-label="Open menu" aria-expanded={menuOpen} aria-controls="mobile-store-menu" onClick={()=>{loadCollectionNavigation();setMenuOpen(true);}}><Menu size={24}/></button></div>
                        <Link href="/" className="boutique-logo" aria-label="We Craft Memories, home"><Image src="/logo.png" alt="We Craft Memories" width={170} height={87} priority className="h-auto w-full object-contain"/></Link>
                        <form className="boutique-search" onSubmit={doSearch} role="search">
                            <label htmlFor={searchId} className="sr-only">Search handmade gifts</label>
                            <Search size={20} aria-hidden="true"/>
                            <input id={searchId} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search handmade gifts…"/>
                            <button type="submit" aria-label="Search products"><span>Search</span><ArrowRight size={17}/></button>
                        </form>
                        <div className="boutique-header-actions">
                            <Link href={ready&&isAuthenticated?"/profile":"/login"} className="boutique-header-action" aria-label={ready&&isAuthenticated?"My account":"Sign in"}><UserRound size={23}/><span>{ready&&isAuthenticated?"Account":"Sign in"}</span></Link>
                            <Link href="/cart" className="boutique-header-action" aria-label={`Shopping bag, ${cartCount} items`}><span className="relative"><ShoppingBag size={24}/>{ready&&cartCount>0&&<span className="boutique-cart-count">{cartCount>99?"99+":cartCount}</span>}</span><span>Bag</span></Link>
                            {ready&&isAuthenticated&&<button type="button" className="hidden min-[1100px]:inline-flex text-xs font-semibold underline" onClick={()=>void logout("/")}>Sign out</button>}
                        </div>
                    </div>
                    <div className="boutique-nav-row">
                        <nav className="boutique-nav" aria-label="Main navigation">{links.map(link=>link.href==="/collections"?<div key={link.href} onMouseEnter={loadCollectionNavigation} onFocus={loadCollectionNavigation} className="group relative flex items-center">{navLink(link.label,link.href)}{collectionLinks.length>0&&<div className="invisible absolute left-0 top-full z-50 min-w-[250px] rounded-xl border bg-white p-2 opacity-0 shadow-lg group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">{collectionLinks.map(c=><Link key={c.slug} className="block rounded-lg px-3 py-2 text-sm hover:bg-[#eef9fa]" href={`/collections/${encodeURIComponent(c.slug)}`}>{c.name}</Link>)}</div>}</div>:navLink(link.label,link.href))}</nav>
                        <div className="boutique-delivery"><MapPin size={17}/><span>Deliver to</span>{preview?<span className="text-sm">Enter PIN</span>:<DeliveryPincodeInput/>}</div>
                    </div>
                </div>
            </header>
            <AnimatePresence>
                {menuOpen && (
                    <div
                        className="fixed inset-0 z-[100] min-[1100px]:hidden"
                        id="mobile-store-menu"
                    >
                        <motion.button
                            type="button"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-[#0c3241]/55"
                            aria-label="Close menu"
                            tabIndex={-1}
                            onClick={() => setMenuOpen(false)}
                        />
                        <motion.div
                            ref={drawerRef}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Navigation menu"
                            initial={reduceMotion ? false : { x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "tween", duration: 0.23 }}
                            className="relative h-full w-[min(88vw,360px)] bg-white shadow-2xl flex flex-col overflow-y-auto"
                        >
                            <div className="flex items-center justify-between border-b border-slate-100 p-5">
                                <span className="font-bold text-xl text-[#065975]">
                                    Explore
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen(false)}
                                    aria-label="Close menu"
                                    className="site-icon-button"
                                >
                                    <X size={23} />
                                </button>
                            </div>
                            <nav
                                aria-label="Mobile navigation"
                                className="p-3 space-y-1"
                            >
                                {links.map((link) =>
                                    navLink(link.label, link.href, true),
                                )}
                                {collectionLinks.map(c=>navLink(c.name,`/collections/${encodeURIComponent(c.slug)}`,true))}
                            </nav>
                            <div className="mx-4 border-t border-slate-100 pt-5 space-y-3">
                                <p className="text-xs uppercase tracking-wider font-bold text-slate-400">
                                    Your account
                                </p>
                                <Link
                                    href={
                                        isAuthenticated ? "/profile" : "/login"
                                    }
                                    onClick={() => setMenuOpen(false)}
                                    className="flex gap-3 items-center text-sm font-semibold py-2 text-[#065975]"
                                >
                                    <UserRound size={18} />
                                    {isAuthenticated
                                        ? "My account & orders"
                                        : "Sign in or create an account"}
                                </Link>
                                <Link
                                    href="/cart"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex gap-3 items-center text-sm font-semibold py-2 text-[#065975]"
                                >
                                    <ShoppingBag size={18} />
                                    Shopping bag ({cartCount})
                                </Link>
                                {isAuthenticated && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            void logout("/");
                                        }}
                                        className="text-sm text-rose-600 py-2 font-medium"
                                    >
                                        Sign out
                                    </button>
                                )}
                            </div>
                            <div className="mx-4 mt-auto pt-8 pb-6">
                                <p className="text-xs text-slate-500 mb-3">
                                    Check delivery to your location
                                </p>
                                <DeliveryPincodeInput />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}