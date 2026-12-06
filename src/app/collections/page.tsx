import {getWebsiteSeo} from "@/lib/websiteSeoSettings";
import {cache} from 'react';
import Link from 'next/link';
import {getCollections,collectionPath} from '@/lib/collections';
import {CollectionCard} from '@/components/CollectionCards';
import {pageMetadata,breadcrumbSchema} from '@/lib/detailSeo';
import {Breadcrumbs,JsonLd} from '@/components/SeoMarkup';
import {publicUrl} from '@/lib/seo';
export const dynamic='force-dynamic';
const get=cache(async()=> (await getCollections()).filter(c=>c.listed));
const title='Handmade Crochet Collections | We Craft Memories';
const description='Explore thoughtfully curated handmade crochet gifts, flowers, accessories and gift collections from We Craft Memories.';
export async function generateMetadata(){const [rows,settings]=await Promise.all([get(),getWebsiteSeo()]);return pageMetadata({title:`Handmade Crochet Collections | ${settings.brandName}`,description,path:'/collections',settings,noindex:!rows.length||rows.every(c=>c.seo.noindex)});}
export default async function Page(){const rows=await get(),crumbs=[{name:'Home',path:'/'},{name:'Collections',path:'/collections'}];return <><JsonLd value={breadcrumbSchema(crumbs)}/><JsonLd value={{'@context':'https://schema.org','@type':'CollectionPage',name:title,url:publicUrl('/collections'),mainEntity:{'@type':'ItemList',itemListElement:rows.map((c,i)=>({'@type':'ListItem',position:i+1,url:publicUrl(collectionPath(c.slug)),name:c.name}))}}}/><Breadcrumbs items={crumbs}/><section className="rounded-[26px] border border-[#dcebf0] bg-gradient-to-br from-[#e7f8fb] to-[#fffaf6] px-6 py-10 sm:px-12 sm:py-14"><p className="text-xs font-bold uppercase tracking-widest text-[#ce3b49]">Find your kind of happy</p><h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#065975] sm:text-5xl">Shop handmade crochet collections</h1><p className="mt-4 max-w-2xl text-slate-600">{description}</p></section>{rows.length?<div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 sm:gap-5">{rows.map(c=><CollectionCard key={c.slug} collection={c}/>)}</div>:<div className="my-10 rounded-xl border p-8 text-center"><p>Our collections are being prepared. Explore our full catalogue in the meantime.</p><Link className="site-button-primary mt-4" href="/products">Shop all products</Link></div>}</>}
