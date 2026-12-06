import Link from "next/link";
import { jsonLd } from "@/lib/detailSeo";
export function JsonLd({value}:{value:unknown}) { return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(value)}}/>; }
export function Breadcrumbs({items}:{items:{name:string;path:string}[]}) { return <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-3 text-sm text-slate-600">{items.map((item,i)=><span key={item.path} className="inline-flex items-center gap-2">{i>0&&<span aria-hidden="true">/</span>}{i===items.length-1?<span aria-current="page">{item.name}</span>:<Link className="text-[#065975] hover:underline" href={item.path}>{item.name}</Link>}</span>)}</nav>; }
