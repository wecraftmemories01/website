import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/** Real product artwork from the original We Craft Memories banner. */
export default function HeroClient() {
    return (
        <section className="boutique-hero" aria-labelledby="boutique-hero-title">
            <div className="boutique-hero-copy">
                <span className="boutique-kicker"><span aria-hidden="true">✳</span> THE JOY OF HANDMADE</span>
                <div aria-hidden="true" className="boutique-kicker">Little gifts. Big feelings.</div>
                <h1 id="boutique-hero-title">Handmade crochet<br/><em>gifts &amp; hampers.</em></h1>
                <p>Discover handmade crochet flowers, keychains, gajras, hair accessories and thoughtful gifts for your special moments.</p>
                <div className="boutique-hero-actions">
                    <Link href="/products" className="site-button-primary">Find your next favourite <ArrowRight size={19}/></Link>
                    <Link href="/hampers" className="boutique-inline-link">Explore gift hampers <ArrowUpRight size={17}/></Link>
                </div>
                <span className="boutique-hero-note"><span aria-hidden="true">♥</span> Made by hand. Given with heart.</span>
            </div>
            <div className="boutique-hero-art">
                <span className="boutique-orbit boutique-orbit-one" aria-hidden="true"/>
                <span className="boutique-orbit boutique-orbit-two" aria-hidden="true"/>
                <Image src="/boutique-hero.webp" alt="Colourful handmade crochet flowers, accessories, figures and a sunflower pouch from We Craft Memories" fill priority sizes="(max-width: 767px) 94vw, (max-width: 1440px) 54vw, 770px" className="boutique-hero-image"/>
                <span className="boutique-art-tag">A little extra joy <span aria-hidden="true">✦</span></span>
            </div>
        </section>
    );
}
