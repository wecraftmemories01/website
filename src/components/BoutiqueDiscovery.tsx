import Link from "next/link";
import { ArrowUpRight, Flower2, Gift, Heart, Sparkles, Wallet } from "lucide-react";

const shortcuts = [
    { label: "Little gifts", detail: "Under ₹199", href: "/products?max=199", icon: Heart, tone: "peach" },
    { label: "Everyday joy", detail: "Under ₹499", href: "/products?max=499", icon: Flower2, tone: "yellow" },
    { label: "Something special", detail: "Under ₹999", href: "/products?max=999", icon: Sparkles, tone: "lilac" },
    { label: "Beautiful bundles", detail: "Gift hampers", href: "/hampers", icon: Gift, tone: "mint" },
];
const occasions = ["Birthday", "Anniversary", "Return gift", "Thank you"];

export default function BoutiqueDiscovery() {
    return <section className="boutique-discovery" aria-labelledby="gift-finder-title">
        <div className="boutique-section-heading">
            <div><span className="boutique-kicker"><Wallet size={15}/> THE GIFT FINDER</span><h2 id="gift-finder-title" className="site-section-title">Thoughtful gifts, any budget.</h2></div>
            <Link href="/products?stock=1" className="boutique-inline-link">Shop available gifts <ArrowUpRight size={17}/></Link>
        </div>
        <div className="boutique-budget-grid">
            {shortcuts.map(({label,detail,href,icon:Icon,tone})=><Link key={href} href={href} className={`boutique-budget-card tone-${tone}`}>
                <span className="boutique-budget-icon"><Icon size={27} strokeWidth={1.7}/></span>
                <span className="boutique-budget-text"><span>{label}</span><strong>{detail}</strong></span>
                <ArrowUpRight size={19} className="boutique-budget-arrow"/>
            </Link>)}
        </div>
        <div className="boutique-occasion-row"><span>Shopping for an occasion?</span><div>{occasions.map(term=><Link key={term} href={`/products?q=${encodeURIComponent(term)}`} title={`Search our products and tags for ${term.toLowerCase()}`}>{term}<ArrowUpRight size={13}/></Link>)}</div></div>
    </section>;
}
