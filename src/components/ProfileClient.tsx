"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import { User, Lock, MapPin, Package, LogOut, LayoutGrid, Heart, ArrowUpRight, ArrowRight, ChevronRight, ShoppingBag, MessageCircle, CheckCircle, Flower2, Mail } from "lucide-react";
import Link from "next/link";
import ProfileFavourites from "./ProfileFavourites";
import api from "@/services/api";
import { useRouter, useSearchParams } from "next/navigation";

import { logout } from "@/lib/auth";
import ProfileOrders from "./ProfileOrders";
import ProfileAddresses from "./ProfileAddresses";
import ProfilePasswordUpdate from "./ProfilePasswordUpdate";
import ProfileSection, { UserProfile } from "./ProfileSection";

import AddressModal, { Address as ModalAddress } from "./AddressModal";
import AddressModalEdit, {
    Address as EditAddressType,
} from "./AddressModalEdit";

/* LocalAddress local type */
type LocalAddress = {
    id: string;
    serverId?: string | null;
    recipientName: string;
    recipientContact: string;
    addressLine1: string;
    addressLine2?: string | null;
    addressLine3?: string | null;
    landmark?: string | null;
    state: string;
    district: string;
    city: string;
    country: string;
    pincode: string;
    isDefault?: boolean;
};

function getStoredCustomerId(): string | null {
    if (typeof window === "undefined") return null;

    try {
        const raw = localStorage.getItem("auth");
        if (!raw) return null;

        const parsed = JSON.parse(raw);
        return parsed?.customerId ?? null;
    } catch (err) {
        console.error("Failed to read customerId from localStorage", err);
        return null;
    }
}

type AccountTab = "overview" | "profile" | "security" | "addresses" | "orders" | "favourites";
const accountTabs: { key: AccountTab; label: string; icon: typeof User; description: string }[] = [
    {key:"overview", label:"Overview", icon:LayoutGrid, description:"Your account at a glance"},
    {key:"orders", label:"My orders", icon:Package, description:"Track and revisit your purchases"},
    {key:"favourites", label:"Saved favourites", icon:Heart, description:"Keep the things you love close"},
    {key:"addresses", label:"Delivery addresses", icon:MapPin, description:"Manage where your gifts go"},
    {key:"profile", label:"Personal details", icon:User, description:"Update your contact information"},
    {key:"security", label:"Password & security", icon:Lock, description:"Keep your account protected"},
];
type RecentOrder = { _id?: string; orderId?: string; orderNumber?: string | number; purchaseDate?: string; orderStatus?: {status?: string} };
/* ---------- MAIN PAGE ---------- */
export default function ProfilePageAlt(): React.ReactElement {
    const router = useRouter();
    const searchParams = useSearchParams();
    const contentRef = useRef<HTMLDivElement | null>(null);
    const [user, setUser] = useState<UserProfile | null>(null);
    const [addresses, setAddresses] = useState<LocalAddress[]>([]);
    const [activeTab, setActiveTab] = useState<AccountTab>("overview");

    const [editingProfile, setEditingProfile] = useState(false);
    const [profileDraft, setProfileDraft] =
        useState<Partial<UserProfile> | null>(null);

    const [addrModalOpen, setAddrModalOpen] = useState(false);
    const [addrDraft, setAddrDraft] = useState<LocalAddress | null>(null);
    const [addrEditing, setAddrEditing] = useState(false);

    const [loadingUser, setLoadingUser] = useState(true);
    const [userError, setUserError] = useState<string | null>(null);

    const [ordersCount, setOrdersCount] = useState<number | null>(null);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [recentOrder, setRecentOrder] = useState<RecentOrder | null>(null);
    const [addressLoading, setAddressLoading] = useState(true);
    const [addressError, setAddressError] = useState(false);
    const [retry, setRetry] = useState(0);

    const API_BASE =
        process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000";

    /* SAFE CUSTOMER ID RESOLVER */
    const resolveCustomerId = () => getStoredCustomerId() ?? user?.id ?? null;

    /** Sync tab with URL on load */
    useEffect(() => {
        const tab = searchParams.get("tab");

        const allowedTabs = [
            "overview",
            "profile",
            "security",
            "addresses",
            "orders",
            "favourites",
        ];

        if (tab && allowedTabs.includes(tab)) {
            setActiveTab(tab as AccountTab);
        } else {
            setActiveTab("overview");
        }
    }, [searchParams]);

    /* ---------- FETCH USER ---------- */
    useEffect(() => {
        const controller = new AbortController();
        const custId = getStoredCustomerId();
        if (!custId) {
            window.location.href = "/login";
            return;
        }

        async function fetchCustomer() {
            setLoadingUser(true);
            setUserError(null);

            try {
                const res = await api.get(`/customer/${custId}`, { signal: controller.signal });
                const payload = res.data;

                if (payload?.ack === "success" && payload?.customerData?._id) {
                    const cd = payload.customerData;

                    const mapped: UserProfile = {
                        id: cd._id,
                        name: cd.name ?? "",
                        email: cd.email ?? "",
                        mobile: cd.mobile ?? "",
                        isEmailVerified: cd.isEmailVerified ?? false,
                    };

                    setUser(mapped);
                    setProfileDraft(mapped);
                } else {
                    throw new Error(
                        "Unexpected response shape from customer API",
                    );
                }
            } catch (err: any) {
                if (controller.signal.aborted) return;
                console.error("Error fetching customer", err);
                setUserError(err?.message ?? "Failed to load customer");
            } finally {
                if (!controller.signal.aborted) setLoadingUser(false);
            }
        }

        fetchCustomer();
        return () => controller.abort();
    }, [API_BASE, retry]);

    /* ---------- FETCH ADDRESSES ---------- */
    useEffect(() => {
        const custId = getStoredCustomerId();
        if (!custId) return;

        let mounted = true;

        async function fetchAddresses() {
            setAddressLoading(true); setAddressError(false);
            try {
                const res = await api.get(`/customer/${custId}/address`);
                const json = res.data;

                if (!mounted) return;

                if (json.ack !== "success" || !Array.isArray(json.addressData)) throw new Error("Unable to load addresses");
                const data: LocalAddress[] = Array.isArray(json.addressData)
                    ? json.addressData.map((s: any) => ({
                          id: s._id
                              ? String(s._id)
                              : `a_${Date.now()}_${Math.random()}`,
                          serverId: s._id ? String(s._id) : null,
                          recipientName: s.recipientName ?? "",
                          recipientContact: s.recipientContact ?? "",
                          addressLine1: s.addressLine1 ?? "",
                          addressLine2: s.addressLine2 ?? null,
                          addressLine3: s.addressLine3 ?? null,
                          landmark: s.landmark ?? null,
                          pincode: s.pincode ?? "",
                          state: s.state ?? "",
                          district: s.district ?? "",
                          city: s.city ?? "",
                          country: s.country ?? "India",
                          isDefault: !!s.isDefault,
                      }))
                    : [];

                setAddresses(data);
            } catch (err) {
                if (mounted) setAddressError(true);
                console.error("addresses fetch error", err);
            } finally { if (mounted) setAddressLoading(false); }
        }

        fetchAddresses();
        return () => {
            mounted = false;
        };
    }, [API_BASE, retry]);

    /* ---------- FETCH ORDERS COUNT ---------- */
    useEffect(() => {
        const custId = resolveCustomerId();
        if (!custId) return;

        const controller = new AbortController();

        async function fetchOrdersCount() {
            setLoadingOrders(true);
            try {
                const res = await api.get(`/sell_order/orders`, {
                    params: { page: 1, limit: 1 }, signal: controller.signal,
                });

                const payload = res.data;

                if (payload.ack !== "success") throw new Error("Unable to load orders");
                setRecentOrder(Array.isArray(payload.data) ? payload.data[0] ?? null : null);
                if (typeof payload.totalRecords === "number") {
                    setOrdersCount(payload.totalRecords);
                } else {
                    setOrdersCount(null);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setOrdersCount(null); setRecentOrder(null);
                    console.error("orders fetch error", err);
                }
            } finally {
                if (!controller.signal.aborted) setLoadingOrders(false);
            }
        }

        fetchOrdersCount();
        return () => controller.abort();
    }, [API_BASE, retry]);

    const defaultAddress = useMemo(
        () => addresses.find((a) => a.isDefault) ?? null,
        [addresses],
    );

    /* ---------- ADDRESS MODAL HANDLERS ---------- */
    function openAddAddress() {
        setAddrDraft({
            id: `a_${Date.now()}`,
            serverId: null,
            recipientName: user?.name ?? "",
            recipientContact: user?.mobile ?? "",
            addressLine1: "",
            addressLine2: null,
            addressLine3: null,
            landmark: null,
            state: "",
            district: "",
            city: "",
            country: "India",
            pincode: "",
            isDefault: addresses.length === 0,
        });
        setAddrEditing(false);
        setAddrModalOpen(true);
    }

    /** Create a tab change helper */
    function changeTab(
        tab: AccountTab,
    ) {
        setActiveTab(tab);

        router.replace(`?tab=${tab}`, { scroll: false });

        // Focus the active view without hiding the navigation behind the header.
        if (typeof window !== "undefined" && window.innerWidth < 900) {
            requestAnimationFrame(() => contentRef.current?.scrollIntoView({block:"start", inline:"nearest", behavior:"auto"}));
        }
    }

    function handleAddressCreated(local: ModalAddress) {
        const normalized: LocalAddress = {
            id: String(local.id),
            serverId: local.serverId ?? null,
            recipientName: local.recipientName ?? "",
            recipientContact: local.recipientContact ?? "",
            addressLine1: local.addressLine1 ?? "",
            addressLine2: local.addressLine2 ?? null,
            addressLine3: local.addressLine3 ?? null,
            landmark: local.landmark ?? null,
            state: local.state ?? "",
            district: local.district ?? "",
            city: local.city ?? "",
            country: local.country ?? "India",
            pincode: local.pincode ?? "",
            isDefault: !!local.isDefault,
        };

        setAddresses((prev) => {
            if (normalized.isDefault) {
                return [
                    ...prev.map((p) => ({ ...p, isDefault: false })),
                    normalized,
                ];
            }
            return [...prev, normalized];
        });
    }

    function handleAddressUpdated(local: EditAddressType) {
        const normalized: LocalAddress = {
            id: String(local.id),
            serverId: local.serverId ?? null,
            recipientName: local.recipientName ?? "",
            recipientContact: local.recipientContact ?? "",
            addressLine1: local.addressLine1 ?? "",
            addressLine2: local.addressLine2 ?? null,
            addressLine3: local.addressLine3 ?? null,
            landmark: local.landmark ?? null,
            state: local.state ?? "",
            district: local.district ?? "",
            city: local.city ?? "",
            country: local.country ?? "India",
            pincode: local.pincode ?? "",
            isDefault: !!local.isDefault,
        };

        setAddresses((prev) => {
            return prev.map((a) => {
                const match =
                    (normalized.serverId &&
                        a.serverId === normalized.serverId) ||
                    a.id === normalized.id;

                if (match) {
                    return { ...a, ...normalized };
                }

                // 🔥 reset other defaults
                if (normalized.isDefault) {
                    return { ...a, isDefault: false };
                }

                return a;
            });
        });
    }

    function closeAddrModal() {
        setAddrModalOpen(false);
        setAddrEditing(false);
        setAddrDraft(null);
    }

    const currentView = accountTabs.find(tab => tab.key === activeTab) ?? accountTabs[0];
    const firstName = user?.name?.trim().split(/\s+/)[0];
    const initials = user?.name?.trim().split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase() || "?";
    const recentId = recentOrder?.orderId || recentOrder?._id;
    const showOrders = activeTab === "orders" && !loadingUser && !userError && !!user;
    return (
        <div className="wcm-account">
            <div className="wcm-account-wrap">
                {showOrders ? (
                    <nav className="wcm-account-crumb wcm-account-order-crumb" aria-label="Breadcrumb">
                        <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true"/>
                        <Link href="/profile?tab=overview">My account</Link><ChevronRight size={13} aria-hidden="true"/>
                        <span aria-current="page">My orders</span>
                    </nav>
                ) : (
                    <div className="wcm-account-top"><div><div className="wcm-account-crumb"><Link href="/">Home</Link><ChevronRight size={13}/> <span>My account</span></div><h1>My account<span>.</span></h1><p>A little space for everything you love.</p></div><Link className="wcm-account-textlink" href="/products">Continue shopping <ArrowUpRight size={16}/></Link></div>
                )}
                {loadingUser ? <div className="wcm-account-state" role="status">Loading your account…</div> : userError || !user ? <div className="wcm-account-state" role="alert"><h2>We couldn't load your account.</h2><p>Please try again or sign in if your session has expired.</p><button className="wcm-account-primary" onClick={()=>setRetry(v=>v+1)}>Try again</button><Link href="/login">Sign in</Link></div> : <div className="wcm-account-layout">
                    <aside className="wcm-account-sidebar">
                        <div className="wcm-account-identity"><div className="wcm-account-avatar">{initials}</div><div><strong>{user.name || "Your account"}</strong><span>{user.email || user.mobile || "WeCraftMemories customer"}</span></div></div>
                        <nav aria-label="Account navigation" className="wcm-account-nav">{accountTabs.map(({key,label,icon:Icon})=><button type="button" key={key} aria-current={activeTab===key?"page":undefined} onClick={()=>changeTab(key)}><Icon size={19}/><span>{label}</span><ChevronRight className="wcm-account-nav-arrow" size={15}/></button>)}</nav>
                        <button type="button" className="wcm-account-logout" onClick={()=>logout("/login")}><LogOut size={18}/> Sign out</button>
                        <div className="wcm-account-side-help"><MessageCircle size={22}/><strong>Here to help</strong><p>Questions about a gift or an order?</p><Link href="/contact">Contact us <ArrowRight size={14}/></Link></div>
                    </aside>
                    <div ref={contentRef} className="wcm-account-content">
                    {activeTab === "overview" ? <>
                        <section className="wcm-account-welcome"><div className="wcm-account-welcome-copy"><span>YOUR WECRAFTMEMORIES SPACE</span><h2>Hello{firstName ? `, ${firstName}` : ""}!</h2><p>From little surprises to special celebrations, keep your handmade finds and orders together.</p><Link href="/products">Find something lovely <ArrowRight size={16}/></Link></div><div className="wcm-account-flower" aria-hidden="true"><Flower2 size={152} strokeWidth={.7}/><Heart size={36} strokeWidth={1}/></div></section>
                        <div className="wcm-account-shortcuts">
                            <button type="button" onClick={()=>changeTab("orders")}><span className="wcm-account-tile-icon peach"><Package size={23}/></span><span><strong>{loadingOrders ? "…" : ordersCount ?? "—"}</strong><small>Orders placed</small></span><ArrowUpRight size={16}/></button>
                            <button type="button" onClick={()=>changeTab("favourites")}><span className="wcm-account-tile-icon lavender"><Heart size={23}/></span><span><strong>Saved</strong><small>Your favourites</small></span><ArrowUpRight size={16}/></button>
                            <button type="button" onClick={()=>changeTab("addresses")}><span className="wcm-account-tile-icon butter"><MapPin size={23}/></span><span><strong>{addressLoading ? "…" : addressError ? "—" : addresses.length}</strong><small>Delivery addresses</small></span><ArrowUpRight size={16}/></button>
                        </div>
                        <section className="wcm-account-panel"><div className="wcm-account-section-head"><div><span className="wcm-account-kicker">YOUR PURCHASES</span><h2>Recent order</h2></div><button className="wcm-account-textlink" onClick={()=>changeTab("orders")}>All orders <ArrowRight size={15}/></button></div>
                        {loadingOrders ? <p role="status">Loading orders…</p> : recentOrder && recentId ? <Link className="wcm-account-order-preview" href={`/profile/order/${encodeURIComponent(recentId)}`}><span className="wcm-account-tile-icon peach"><Package size={26}/></span><span><strong>Order #{recentOrder.orderNumber ?? recentId}</strong><small>{recentOrder.orderStatus?.status || "View order details"}{recentOrder.purchaseDate ? ` · ${new Date(recentOrder.purchaseDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"})}` : ""}</small></span><ChevronRight size={20}/></Link> : ordersCount === 0 ? <div className="wcm-account-empty"><ShoppingBag size={34} strokeWidth={1.4}/><div><strong>Your first handmade find awaits</strong><p>Orders you place will appear here.</p></div><Link className="wcm-account-primary" href="/products">Explore the collection</Link></div> : <p role="status">Order preview unavailable. <button className="wcm-account-textlink" onClick={()=>changeTab("orders")}>View orders</button></p>}</section>
                        <div className="wcm-account-bottom-grid"><section className="wcm-account-panel"><div className="wcm-account-section-head"><span className="wcm-account-tile-icon butter"><MapPin size={21}/></span><button className="wcm-account-textlink" onClick={()=>changeTab("addresses")}>Manage <ArrowRight size={14}/></button></div><h2>Delivery address</h2>{addressLoading ? <p>Loading addresses…</p> : addressError ? <p>Address details unavailable.</p> : defaultAddress ? <><strong>{defaultAddress.recipientName}</strong><p>{[defaultAddress.addressLine1,defaultAddress.city,defaultAddress.state,defaultAddress.pincode].filter(Boolean).join(", ")}</p></> : <><p>{addresses.length ? "Choose a default address for your deliveries." : "Save an address for a quicker checkout next time."}</p><button className="wcm-account-textlink" onClick={addresses.length ? ()=>changeTab("addresses") : openAddAddress}>{addresses.length ? "Choose default" : "Add an address"} <ArrowRight size={14}/></button></>}</section><section className="wcm-account-panel"><div className="wcm-account-section-head"><span className="wcm-account-tile-icon lavender"><Mail size={21}/></span><button className="wcm-account-textlink" onClick={()=>changeTab("profile")}>Edit <ArrowRight size={14}/></button></div><h2>Personal details</h2><strong>{user.name}</strong><p>{user.email || "No email set"}</p>{user.mobile && <p>{user.mobile}</p>}{user.isEmailVerified && <span className="wcm-account-verified"><CheckCircle size={15}/> Email verified</span>}</section></div>
                    </> : activeTab !== "orders" ? <div className="wcm-account-view-title"><span className="wcm-account-kicker">MY ACCOUNT / {currentView.label.toUpperCase()}</span><h2>{currentView.label}</h2><p>{currentView.description}</p></div> : null}

                    {activeTab === "profile" && user && (
                        <ProfileSection
                            user={user}
                            editing={editingProfile}
                            draft={profileDraft || user}
                            onEdit={() => setEditingProfile((prev) => !prev)}
                            onChangeDraft={(field, value) =>
                                setProfileDraft((prev) => ({
                                    ...(prev || {}),
                                    [field]: value,
                                }))
                            }
                            onSave={(updated) => {
                                const merged: UserProfile = {
                                    ...(user ?? ({} as UserProfile)),
                                    ...(updated as UserProfile),
                                };
                                setUser(merged);
                                setEditingProfile(false);
                                setProfileDraft(merged);
                            }}
                        />
                    )}

                    {activeTab === "security" && (
                        <ProfilePasswordUpdate />
                    )}

                    {activeTab === "favourites" && <ProfileFavourites customerId={user.id}/>}
                    {activeTab === "addresses" && (addressLoading ? <div role="status" className="wcm-account-panel">Loading addresses…</div> : addressError ? <div role="alert" className="wcm-account-panel">Could not load addresses. <button className="wcm-account-textlink" onClick={()=>setRetry(v=>v+1)}>Try again</button></div> : (
                        <ProfileAddresses
                            addresses={addresses.map((a) => ({
                                id: a.id,
                                serverId: a.serverId ?? null,
                                recipientName: a.recipientName,
                                recipientContact: a.recipientContact,
                                addressLine1: a.addressLine1,
                                addressLine2: a.addressLine2 ?? null,
                                addressLine3: a.addressLine3 ?? null,
                                landmark: a.landmark ?? null,
                                pincode: a.pincode,
                                city: a.city,
                                state: a.state,
                                country: a.country,
                                district: a.district,
                                isDefault: !!a.isDefault,
                            }))}
                            onAdd={openAddAddress}
                            onEdit={(a) => {
                                setAddrEditing(true);
                                setAddrDraft({
                                    id: a.id,
                                    serverId: a.serverId ?? null,
                                    recipientName: a.recipientName,
                                    recipientContact: a.recipientContact,
                                    addressLine1: a.addressLine1 ?? "",
                                    addressLine2: a.addressLine2 ?? null,
                                    addressLine3: a.addressLine3 ?? null,
                                    landmark: a.landmark ?? null,
                                    state: a.state ?? "",
                                    district: a.district ?? "",
                                    city: a.city ?? "",
                                    country: a.country ?? "India",
                                    pincode: a.pincode ?? "",
                                    isDefault: !!a.isDefault,
                                });
                                setAddrModalOpen(true);
                            }}
                            onDelete={(id) => {setAddresses(prev=>prev.filter(a=>a.id!==String(id)&&a.serverId!==String(id))); setRetry(v=>v+1);}}
                            onSetDefault={(id) =>
                                setAddresses((prev) =>
                                    prev.map((p) => ({
                                        ...p,
                                        isDefault: p.id === String(id) || p.serverId === String(id),
                                    })),
                                )
                            }
                        />
                    ))}

                    {activeTab === "orders" && (
                        <ProfileOrders apiBase={API_BASE} />
                    )}
                    </div>
                </div>}
            </div>

            {/* ADDRESS MODALS */}
            {addrEditing && addrDraft ? (
                <AddressModalEdit
                    show={addrModalOpen}
                    onClose={closeAddrModal}
                    editAddress={{ ...addrDraft }}
                    onUpdated={(updated) => {
                        handleAddressUpdated(updated);
                        closeAddrModal();
                    }}
                    onCreated={(created) => {
                        handleAddressCreated(created);
                        closeAddrModal();
                    }}
                />
            ) : (
                <AddressModal
                    show={addrModalOpen}
                    onClose={closeAddrModal}
                    onCreated={(local) => {
                        handleAddressCreated(local);
                        closeAddrModal();
                    }}
                />
            )}
        </div>
    );
}