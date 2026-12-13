import Link from 'next/link';
import { ArrowRight, Quote, ShoppingBag } from 'lucide-react';
import HamperMediaImage from '@/components/HamperMediaImage';
import ProductCardClient from '@/components/ProductCardClient';
import HamperQuickAddButton from '@/components/HamperQuickAddButton';
import { hamperPath, currencyINR } from '@/lib/hampers';
import { dateLabel, journalPath, type JournalSummary, type JournalBlock } from '@/lib/journal';
import { journalHeadingId } from '@/lib/journalReading';
import type { CollectionItem } from '@/lib/collections';

export function JournalCard({ article: a, headingLevel = 2 }: { article: JournalSummary; headingLevel?: 2 | 3 }) {
    const Heading = headingLevel === 3 ? 'h3' : 'h2';
    return <article className="min-w-0 overflow-hidden rounded-[22px] border border-[#dcebf0] bg-white shadow-sm">
        <Link href={journalPath(a.slug)} className="group flex h-full flex-col">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#eefafc]"><HamperMediaImage src={a.image} alt={a.seo.imageAlt || a.title} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105"/></div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="break-words text-xs font-semibold uppercase tracking-wider text-[#a53d47]">{a.category}</p>
                <Heading className="mt-2 break-words text-xl font-bold leading-snug text-[#065975]">{a.title}</Heading>
                <p className="mt-2 line-clamp-3 break-words text-sm leading-6 text-slate-600">{a.summary}</p>
                <p className="mt-3 text-xs text-slate-500">{dateLabel(a.publishedAt)}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#065975] group-hover:underline">Read the story <ArrowRight size={15} aria-hidden="true"/></span>
            </div>
        </Link>
    </article>;
}

export function JournalContent({ blocks }: { blocks: JournalBlock[] }) {
    return <div className="max-w-[70ch] space-y-6 break-words text-base leading-[1.85] text-[#35535f] sm:text-[17px]">
        {blocks.map((b, i) => {
            if (!b.text.trim()) return null;
            if (b.type === 'heading') return <h2 key={i} id={journalHeadingId(i)} className="border-b border-[#deebef] pb-3 pt-5 font-[family-name:var(--boutique-display)] text-[clamp(1.5rem,2.5vw,2.1rem)] font-normal leading-tight text-[#173b4a] first:pt-0">{b.text}</h2>;
            if (b.type === 'quote') return <blockquote key={i} className="rounded-r-2xl border-l-4 border-[#82b7bd] bg-[#f0f8f7] p-5 text-[#173b4a] sm:p-7"><Quote size={24} className="mb-3 text-[#065975]" aria-hidden="true"/><p className="whitespace-pre-wrap font-[family-name:var(--boutique-display)] text-xl italic leading-relaxed">{b.text}</p></blockquote>;
            if (b.type === 'bullets' || b.type === 'numbered') {
                const lines = b.text.split('\n').filter(t => t.trim()).map((t, j) => <li key={j} className="pl-1 marker:font-semibold marker:text-[#065975]">{t.trim()}</li>);
                return b.type === 'numbered' ? <ol key={i} className="list-decimal space-y-2 pl-6">{lines}</ol> : <ul key={i} className="list-disc space-y-2 pl-6">{lines}</ul>;
            }
            return <p key={i} className="whitespace-pre-wrap">{b.text}</p>;
        })}
    </div>;
}

export function JournalShop({ items }: { items: CollectionItem[] }) {
    if (!items.length) return null;
    return <section id="journal-shop" aria-labelledby="journal-shop-title" className="min-w-0 rounded-[24px] border border-[#deebef] bg-[#eff8f7] p-4 sm:p-8 xl:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
                <p className="boutique-kicker uppercase"><ShoppingBag size={15} aria-hidden="true"/> From inspiration to gifting</p>
                <h2 id="journal-shop-title" className="site-section-title mt-2">Shop gifts from this story</h2>
                <p className="mt-3 max-w-[65ch] text-sm leading-6 text-[#48616a]">Discover the handmade pieces featured in this article. Prices and availability may change.</p>
            </div>
            <Link href="/products" className="site-button-outline">Explore all gifts <ArrowRight size={16} aria-hidden="true"/></Link>
        </div>
        <div className="mt-6 grid min-w-0 grid-cols-1 gap-4 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map(i => i.type === 'product' ? <ProductCardClient key={`p${i.data._id}`} product={i.data}/> :
                <article key={`h${i.data.hamperId}`} className="flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#dcebf0] bg-white shadow-sm">
                    <Link href={hamperPath(i.data)} className="group flex flex-1 flex-col">
                        <div className="relative aspect-square overflow-hidden bg-[#eefafc]"><HamperMediaImage src={i.data.hamperImage} alt={i.data.seo?.imageAlt || i.data.hamperName} sizes="(max-width:399px) 100vw, (max-width:1023px) 50vw, (max-width:1279px) 33vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105"/></div>
                        <div className="flex-1 p-4"><p className="text-xs text-slate-500">Gift hamper</p><h3 className="mt-1 break-words font-bold text-[#173b4a]">{i.data.hamperName}</h3><p className="mt-2 font-bold text-[#065975]">{i.data.price > 0 ? currencyINR(i.data.price) : 'Price unavailable'}</p></div>
                    </Link>
                    <div className="p-4 pt-0"><HamperQuickAddButton hamper={i.data}/></div>
                </article>)}
        </div>
    </section>;
}

export function HomeJournal({ articles }: { articles: JournalSummary[] }) {
    if (!articles.length) return null;
    return <section className="site-section mt-10"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#ce3b49]">Little stories. Lovely gifts.</p><h2 className="site-section-title mt-2">The Gifting Journal</h2><p className="mt-2 text-sm text-slate-600">Handmade inspiration and thoughtful gifting ideas.</p></div><Link href="/journal" className="site-button-outline">Explore the journal <ArrowRight size={16}/></Link></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{articles.slice(0, 3).map(a => <JournalCard key={a.slug} article={a}/>)}</div></section>;
}
