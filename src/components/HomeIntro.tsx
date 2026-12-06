import HeroClient from "@/components/HeroClient";
import {Heart, PackageCheck, ShieldCheck, Truck} from "lucide-react";

export default function HomeIntro() {
    return <>
            <HeroClient />
            <div className="boutique-trust" aria-label="Shop with confidence">
                {[
                    {Icon:Heart,title:"Handmade with heart",description:"Thoughtful crochet creations"},
                    {Icon:ShieldCheck,title:"Secure checkout",description:"Payments via Razorpay"},
                    {Icon:PackageCheck,title:"Packed with care",description:"Prepared for your special moments"},
                    {Icon:Truck,title:"Delivery across serviceable PIN codes",description:"Check charges before ordering"},
                ].map(({Icon,title,description})=><div key={title}><Icon size={23} strokeWidth={1.65}/><span><strong>{title}</strong><small>{description}</small></span></div>)}
            </div>
    </>;
}
