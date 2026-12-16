"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import {defaultHomepage,type HomepageSettings} from "@/lib/homepage";
import { motion } from "framer-motion";
import HamperMediaImage from "@/components/HamperMediaImage";
import HamperQuickAddButton from "@/components/HamperQuickAddButton";
import {
    currencyINR,
    hamperPath,
    listHampers,
    type Hamper,
} from "@/lib/hampers";

/** Uses the public hamper listing endpoint; no homepage-specific API changes required. */
export default function HomeHamperGrid({initialHampers,settings=defaultHomepage}: {initialHampers?: Hamper[];settings?:HomepageSettings} = {}) {
    const [hampers, setHampers] = useState<Hamper[]>(initialHampers ?? []);
    const [loading, setLoading] = useState(initialHampers === undefined);

    useEffect(() => {
        if (initialHampers !== undefined) return;
        let active = true;
        listHampers(1, 8)
            .then(({ data }) => {
                if (active) setHampers(data);
            })
            .catch(() => {
                if (active) setHampers([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [initialHampers]);

    if (!loading && !hampers.length) return null;
    return (
        <section aria-label="Handmade gift hampers">
            <div className="home-hamper-hero"><div className="home-hamper-photo"><HamperMediaImage src={settings.hamperImage || hampers[0]?.hamperImage} alt="A handmade gift hamper" sizes="(max-width:767px) 94vw, 45vw" className="object-contain"/></div><div className="home-editorial-copy"><span className="boutique-kicker">Beautifully curated</span><h2 className="site-section-title">{settings.hamperTitle}</h2><p>{settings.hamperDescription}</p><Link href="/hampers" className="site-button-primary">Explore gift hampers <ArrowRight size={17}/></Link></div></div>
            {loading ? (
                <div
                    className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
                    aria-label="Loading gift hampers"
                >
                    {Array.from({ length: 4 }, (_, index) => (
                        <div
                            key={index}
                            className="aspect-[4/5] animate-pulse rounded-[24px] bg-[#e9f4f5]"
                        />
                    ))}
                </div>
            ) : hampers.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                    {hampers.slice(0, 4).map((hamper, index) => (
                        <motion.div
                            key={hamper.hamperId}
                            initial={false}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{
                                duration: 0.32,
                                delay: index * 0.055,
                            }}
                            className="min-w-0"
                        >
                            <div className="home-hamper-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#d8ebef] bg-white shadow-[0_10px_30px_rgba(33,67,46,.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#9ed5df] hover:shadow-[0_22px_45px_rgba(33,67,46,.12)] motion-reduce:transform-none">
                                <Link href={hamperPath(hamper)} className="flex flex-1 flex-col">
                                <div className="home-hamper-card-image relative aspect-[5/4.5] overflow-hidden bg-[#eef9fa]">
                                    <HamperMediaImage
                                        src={hamper.hamperImage}
                                        alt={hamper.seo?.imageAlt?.trim() || hamper.hamperName}
                                        sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                        iconSize={48}
                                        className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                                    />
                                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1.5 text-[10px] font-extrabold text-[#116981] shadow-sm sm:text-xs">
                                        {hamper.isAvailableForSale
                                            ? "Curated gift"
                                            : "Currently unavailable"}
                                    </span>
                                </div>
                                <div className="home-hamper-card-info flex min-h-[132px] flex-1 flex-col p-3.5 sm:p-5">
                                    <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7c949d]">
                                        <Package size={12} /> Gift hamper
                                    </p>
                                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#193c4d] sm:text-lg">
                                        {hamper.hamperName}
                                    </h3>
                                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                                        <span className="text-base font-extrabold text-[#065975] sm:text-xl">
                                            {Number(hamper.price)>0?currencyINR(Number(hamper.price)):"Price unavailable"}
                                        </span>
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e6f7f9] text-[#065975] transition-colors group-hover:bg-[#065975] group-hover:text-white">
                                            <ArrowRight size={17} />
                                        </span>
                                    </div>
                                </div>
                                </Link>
                                <div className="home-hamper-card-action px-3.5 pb-3.5 sm:px-5 sm:pb-5">
                                    <HamperQuickAddButton hamper={hamper} />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#d8ebef] bg-[#f0fafb] p-6 sm:p-8">
                    <div>
                        <p className="text-lg font-bold text-[#065975]">
                            Your next thoughtful surprise awaits.
                        </p>
                        <p className="mt-2 text-sm text-[#607987]">
                            Explore our hamper collection.
                        </p>
                    </div>
                    <Link href="/hampers" className="site-button-primary">
                        Browse hampers <ArrowRight size={16} />
                    </Link>
                </div>
            )}
        </section>
    );
}