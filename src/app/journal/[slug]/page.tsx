import { cache } from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Clock3, Gift, MapPin, UserRound } from 'lucide-react';
import { getArticle, journalPath, dateLabel, articleSchema } from '@/lib/journal';
import { journalReadingGuide } from '@/lib/journalReading';
import { getWebsiteSeo } from '@/lib/websiteSeoSettings';
import { pageMetadata, breadcrumbSchema, seoDescription } from '@/lib/detailSeo';
import { PublicApiError, detailPath, type SearchParams } from '@/lib/seo';
import { Breadcrumbs, JsonLd } from '@/components/SeoMarkup';
import HamperMediaImage from '@/components/HamperMediaImage';
import { JournalCard, JournalContent, JournalShop } from '@/components/JournalCards';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };
const get = cache(async (slug: string) => {
    try { return await getArticle(slug); }
    catch (e) { if (e instanceof PublicApiError && e.status === 404) notFound(); throw e; }
});

export async function generateMetadata({ params }: Props) {
    const { slug } = await params;
    const [{ article: a }, settings] = await Promise.all([get(slug), getWebsiteSeo()]);
    const metadata = pageMetadata({ title: a.seo.metaTitle || `${a.title} | ${settings.brandName}`, description: seoDescription(a.seo.metaDescription, a.summary), path: journalPath(a.slug), image: a.image, noindex:a.seo.noindex, settings });
    return { ...metadata, openGraph: { ...metadata.openGraph, type: 'article' as const, publishedTime: a.publishedAt, modifiedTime: a.updatedAt } };
}

export default async function Page({ params, searchParams }: Props) {
    const { slug } = await params;
    const [data, settings] = await Promise.all([get(slug), getWebsiteSeo()]);
    const { article: a, items, collections, stalls, related } = data;
    const path = journalPath(a.slug);
    if (slug !== a.slug) {
        const q = new URLSearchParams();
        for (const [k, v] of Object.entries(await searchParams)) {
            if (Array.isArray(v)) v.forEach(x => q.append(k, x));
            else if (v !== undefined) q.append(k, v);
        }
        permanentRedirect(path + (q.size ? `?${q}` : ''));
    }
    const crumbs = [{ name: 'Home', path: '/' }, { name: 'Gifting Journal', path: '/journal' }, { name: a.title, path }];
    const { headings, minutes } = journalReadingGuide(a.blocks);
    const published = dateLabel(a.publishedAt);
    const hasExplore = collections.length > 0 || stalls.length > 0;
    const guideLinks = [
        ...headings,
        ...(items.length ? [{ id: 'journal-shop', text: 'Shop gifts from this story' }] : []),
        ...(hasExplore ? [{ id: 'journal-explore', text: 'Explore more' }] : []),
        ...(related.length ? [{ id: 'journal-related', text: 'More from the Journal' }] : []),
    ];
    return (
        <div className="w-full min-w-0 space-y-7 sm:space-y-10">
            <div className="min-w-0 [overflow-wrap:anywhere]"><Breadcrumbs items={crumbs}/></div>
            <JsonLd value={breadcrumbSchema(crumbs)}/>
            <JsonLd value={articleSchema(a, settings.brandName)}/>
            <article aria-labelledby="journal-title" className="min-w-0 overflow-hidden rounded-[24px] border border-[#deebef] bg-white shadow-[0_6px_22px_rgba(6,89,117,0.045)]">
                <header className={`grid min-w-0 items-center gap-7 border-b border-[#deebef] bg-gradient-to-br from-[#eaf7f8] via-[#f8fcfb] to-[#fff1e8] px-5 py-8 sm:px-9 sm:py-11 xl:px-12 xl:py-14 ${a.image ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.56fr)]' : ''}`}>
                    <div className="min-w-0">
                        <div className="mb-6"><Link href="/journal" className="boutique-inline-link"><ArrowLeft size={16} aria-hidden="true"/> All journal stories</Link></div>
                        <p className="boutique-kicker max-w-full flex-wrap uppercase [overflow-wrap:anywhere]">The Gifting Journal{a.category ? ` / ${a.category}` : ''}</p>
                        <h1 id="journal-title" className="mt-3 max-w-[28ch] break-words font-[family-name:var(--boutique-display)] text-[clamp(2.05rem,4vw,3.65rem)] font-normal leading-[1.12] tracking-[-0.035em] text-[#173b4a]">{a.title}</h1>
                        {a.summary && <p className="mt-5 max-w-[65ch] break-words text-base leading-7 text-[#48616a] sm:text-lg sm:leading-8">{a.summary}</p>}
                        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#cfe2e3] pt-5 text-sm text-[#48616a]">
                            <span className="inline-flex min-w-0 items-center gap-2 break-words"><UserRound size={16} className="shrink-0 text-[#065975]" aria-hidden="true"/><span className="min-w-0 [overflow-wrap:anywhere]">By {a.author || settings.brandName}</span></span>
                            {published && <time dateTime={a.publishedAt} className="inline-flex items-center gap-2"><CalendarDays size={16} className="shrink-0 text-[#065975]" aria-hidden="true"/>{published}</time>}
                            {minutes > 0 && <span className="inline-flex items-center gap-2"><Clock3 size={16} className="shrink-0 text-[#065975]" aria-hidden="true"/>{minutes} min read</span>}
                        </div>
                    </div>
                    {a.image && <div className="relative aspect-[16/10] min-w-0 overflow-hidden rounded-[18px] border border-white bg-[#e6f7f9] shadow-sm">
                        <HamperMediaImage src={a.image} alt={a.seo.imageAlt || a.title} sizes="(max-width: 1023px) 90vw, 36vw" className="object-cover" priority/>
                    </div>}
                </header>
                <div className={`grid min-w-0 items-start gap-8 px-5 py-8 sm:px-9 sm:py-11 xl:px-12 xl:py-14 ${guideLinks.length ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.56fr)]' : ''}`}>
                    {guideLinks.length > 0 && <aside className="min-w-0 lg:col-start-2 lg:row-start-1">
                        <nav aria-label="In this story" className="rounded-[18px] border border-[#deebef] bg-[#f5faf9] p-5 sm:p-6">
                            <div className="flex items-center gap-2 text-[#065975]"><BookOpen size={20} aria-hidden="true"/><h2 className="text-base font-bold">In this story</h2></div>
                            <ul className="mt-3 divide-y divide-[#deebef]">
                                {guideLinks.map(link => <li key={link.id}><a href={`#${link.id}`} className="group flex min-h-11 items-center justify-between gap-3 py-3 text-sm leading-5 text-[#35535f] hover:text-[#065975] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065975]"><span className="min-w-0 break-words">{link.text}</span><ArrowRight size={15} className="shrink-0 text-[#065975]" aria-hidden="true"/></a></li>)}
                            </ul>
                        </nav>
                        {items.length > 0 && <div className="mt-4 rounded-[18px] border border-[#eedfd1] bg-[#fff7ef] p-5 sm:p-6">
                            <Gift size={23} className="text-[#94503c]" aria-hidden="true"/>
                            <h2 className="mt-3 text-lg font-semibold text-[#173b4a]">Inspired by this story?</h2>
                            <p className="mt-2 text-sm leading-6 text-[#58666b]">Explore the handmade gifts featured in this article.</p>
                            <a className="site-button-outline mt-4 w-full" href="#journal-shop">Shop the story <ArrowRight size={16} aria-hidden="true"/></a>
                        </div>}
                    </aside>}
                    <div className="min-w-0 lg:col-start-1 lg:row-start-1">
                        <JournalContent blocks={a.blocks}/>
                    </div>
                </div>
            </article>
            <JournalShop items={items}/>
            {hasExplore && <section id="journal-explore" aria-labelledby="journal-explore-title" className="rounded-[22px] border border-[#deebef] bg-white p-5 sm:p-8 xl:p-10">
                <p className="boutique-kicker uppercase">Discover something new</p>
                <h2 id="journal-explore-title" className="site-section-title mt-2">Explore more from this story</h2>
                <p className="mt-3 text-sm leading-6 text-[#48616a]">Continue exploring the collections and exhibitions mentioned in this article.</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {collections.map(c => <Link key={`collection-${c.slug}`} href={detailPath('collections', c.slug)} className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#deebef] bg-[#f5faf9] p-4 hover:border-[#86b5c0]">
                        <Gift size={20} className="shrink-0 text-[#065975]" aria-hidden="true"/><div className="min-w-0 flex-1"><p className="text-xs font-medium text-[#48616a]">Collection</p><p className="mt-1 break-words font-semibold text-[#173b4a] group-hover:underline">{c.name}</p></div><ArrowUpRight size={17} className="shrink-0 text-[#065975]" aria-hidden="true"/>
                    </Link>)}
                    {stalls.map(s => <Link key={`stall-${s.id}`} href={detailPath('stalls', s.slug)} className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#deebef] bg-[#f5faf9] p-4 hover:border-[#86b5c0]">
                        <MapPin size={20} className="shrink-0 text-[#065975]" aria-hidden="true"/><div className="min-w-0 flex-1"><p className="text-xs font-medium text-[#48616a]">Exhibition</p><p className="mt-1 break-words font-semibold text-[#173b4a] group-hover:underline">{s.name}</p>{s.location && <p className="mt-1 break-words text-sm text-[#48616a]">{s.location}</p>}</div><ArrowUpRight size={17} className="shrink-0 text-[#065975]" aria-hidden="true"/>
                    </Link>)}
                </div>
            </section>}
            {related.length > 0 && <section id="journal-related" aria-labelledby="journal-related-title" className="min-w-0 border-t border-[#deebef] pt-8 sm:pt-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div><p className="boutique-kicker uppercase">Keep the inspiration going</p><h2 id="journal-related-title" className="site-section-title mt-2">More from the Journal</h2><p className="mt-3 text-sm leading-6 text-[#48616a]">More gifting ideas, stories and handmade inspiration.</p></div>
                    <Link href="/journal" className="site-button-outline">View all stories <ArrowRight size={16} aria-hidden="true"/></Link>
                </div>
                <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map(r => <JournalCard key={r.slug} article={r} headingLevel={3}/>)}</div>
            </section>}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#deebef] py-5">
                <Link href="/journal" className="boutique-inline-link"><ArrowLeft size={16} aria-hidden="true"/> Back to all stories</Link>
                <Link href="/products" className="boutique-inline-link">Explore handmade gifts <ArrowRight size={16} aria-hidden="true"/></Link>
            </div>
        </div>
    );
}
