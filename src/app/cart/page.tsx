import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ClientCart from "../../components/ClientCart";

export const metadata = {
    title: "Your Shopping Cart | Cute Handmade Gifts & Crochet Toys – WeCraftMemories",
    description:
        "Check your cart and complete your order at WeCraftMemories. Buy adorable handmade crochet toys, sunflower decor, and unique handcrafted gifts made with care.",
};

export default function Page() {
    return (
        <div className="boutique-cart w-full max-w-[1520px] mx-auto">
            <header className="wcm-checkout-heading">
                <div><nav aria-label="Checkout progress" className="boutique-checkout-steps"><strong aria-current="step">Shopping bag</strong><span aria-hidden="true">›</span><span>Checkout</span><span aria-hidden="true">›</span><span>Confirmation</span></nav><h1 className="site-section-title">Your shopping bag</h1><p className="text-sm text-slate-500">Review your handmade finds before checkout.</p></div>
                <Link href="/products" className="boutique-inline-link"><ArrowLeft size={16}/> Keep shopping</Link>
            </header>

            <ClientCart />
        </div>
    );
}
