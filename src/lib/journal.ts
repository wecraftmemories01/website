import {publicJson,detailPath,publicUrl} from '@/lib/seo';
import {seoImage} from '@/lib/detailSeo';
import type {CollectionItem,CollectionLink} from '@/lib/collections';
export type JournalBlock={type:'paragraph'|'heading'|'bullets'|'numbered'|'quote';text:string};
export type JournalSummary={title:string;slug:string;summary:string;category:string;author?:string;image?:string|null;featured:boolean;publishedAt:string;updatedAt:string;seo:{metaTitle?:string;metaDescription?:string;imageAlt?:string;noindex:boolean}};
export type JournalList={data:JournalSummary[];page:number;limit:number;total:number;categories:string[];hasIndexable:boolean};
export type JournalDetail={article:JournalSummary&{blocks:JournalBlock[]};items:CollectionItem[];collections:CollectionLink[];stalls:{id:string;slug:string;name:string;location?:string}[];related:JournalSummary[]};
export const journalPath=(slug:string)=>detailPath('journal',slug);
export async function getJournal(page=1,category=''){const q=new URLSearchParams({page:String(page)});if(category)q.set('category',category);return publicJson<JournalList>(`/journal?${q}`);}
export async function getArticle(slug:string){return publicJson<JournalDetail>(`/journal/${encodeURIComponent(slug)}`);}
export function dateLabel(value:string){const d=new Date(value);return Number.isFinite(+d)?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'}).format(d):'';}
export function articleSchema(a:JournalSummary,brand:string){const url=publicUrl(journalPath(a.slug)),image=seoImage(a.image);return {'@context':'https://schema.org','@type':'BlogPosting','@id':`${url}#article`,headline:a.title,description:a.summary,mainEntityOfPage:{'@type':'WebPage','@id':url},url,datePublished:a.publishedAt,dateModified:a.updatedAt,inLanguage:'en-IN',articleSection:a.category,author:a.author?{'@type':'Person',name:a.author}:{'@type':'Organization','@id':publicUrl('/#organization'),name:brand},publisher:{'@type':'Organization','@id':publicUrl('/#organization'),name:brand,logo:{'@type':'ImageObject',url:publicUrl('/logo.png')}},...(image?{image:[image]}:{})};}
