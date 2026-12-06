import type { Metadata } from "next";
import type {WebsiteSeoSettings} from "./websiteSeoSettings";
import { cleanDescription, publicUrl, SITE_ORIGIN } from "./seo";
import { publicImageUrl } from "./publicImageUrl";
export const BRAND = "We Craft Memories";
export const homeTitle = "Handmade Crochet Gifts Online in India | We Craft Memories";
export const homeDescription = "Shop handmade crochet flowers, keychains, gajras, hair accessories, bags and gift hampers at We Craft Memories. Thoughtfully handcrafted gifts in India.";
export function seoImage(value?: string | null): string | undefined {
    const image = publicImageUrl(value);
    if (!image) return undefined;
    try { const url = new URL(image, SITE_ORIGIN); return /^https?:$/.test(url.protocol) ? url.href : undefined; } catch { return undefined; }
}
export function seoDescription(...values: (string | null | undefined)[]) {
    return values.map(cleanDescription).find(Boolean) || "";
}
export function pageMetadata({title,description,path,image,noindex=false,settings}: {title:string;description:string;path:string;image?:string|null;noindex?:boolean;settings?:WebsiteSeoSettings}): Metadata {
    const url = publicUrl(path);
    const preview = seoImage(image) || seoImage(settings?.sharingImage) || publicUrl("/banner.png");
    return {title,description,alternates:{canonical:url},robots:{index:!noindex,follow:true},
        openGraph:{title,description,url,siteName:settings?.brandName||BRAND,type:"website",locale:"en_IN",images:[{url:preview}]},
        twitter:{card:"summary_large_image",title,description,images:[preview]}};
}
export function breadcrumbSchema(items: {name:string;path:string}[]) {
    return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,item:publicUrl(item.path)}))};
}
export function productSchema(input: {name:string;description:string;path:string;images:(string|null|undefined)[];sku?:string|number;category?:string;color?:string[];price?:number;available:boolean;brand?:string}) {
    const url=publicUrl(input.path);
    const images=[...new Set(input.images.map(seoImage).filter((v):v is string=>!!v))];
    return {"@context":"https://schema.org","@type":"Product","@id":`${url}#product`,name:input.name,url,
        ...(input.description?{description:input.description}:{}), ...(images.length?{image:images}:{}),
        ...(input.sku!=null?{sku:String(input.sku)}:{}),brand:{"@type":"Brand",name:input.brand||BRAND},
        ...(input.category?{category:input.category}:{}),...(input.color?.length?{color:input.color.join(", ")}:{}),
        ...(typeof input.price==="number"&&Number.isFinite(input.price)&&input.price>0?{offers:{"@type":"Offer",url,price:input.price,priceCurrency:"INR",availability:`https://schema.org/${input.available?"InStock":"OutOfStock"}`,itemCondition:"https://schema.org/NewCondition"}}:{})};
}
export const brandSchema = {"@context":"https://schema.org","@graph":[
    {"@type":["Organization","OnlineStore"],"@id":publicUrl("/#organization"),name:BRAND,url:publicUrl("/"),logo:publicUrl("/logo.png"),sameAs:["https://www.instagram.com/wecraftmemories01/","https://in.pinterest.com/wecraftmemories/","https://www.youtube.com/@WeCraftMemories","https://www.facebook.com/profile.php?id=61554979132861"]},
    {"@type":"WebSite","@id":publicUrl("/#website"),name:BRAND,url:publicUrl("/"),inLanguage:"en-IN",publisher:{"@id":publicUrl("/#organization")}}
]};

export function configuredBrandSchema(settings: WebsiteSeoSettings) {
    const org = {"@type":["Organization","OnlineStore"],"@id":publicUrl("/#organization"),name:settings.brandName,url:publicUrl("/"),logo:publicUrl("/logo.png"),sameAs:[settings.instagram,settings.pinterest,settings.youtube,settings.facebook].filter(Boolean),...(settings.businessDescription?{description:settings.businessDescription}:{}),...(settings.contactEmail?{email:settings.contactEmail}:{}),...(settings.contactPhone?{telephone:settings.contactPhone}:{})};
    return {"@context":"https://schema.org","@graph":[org,{"@type":"WebSite","@id":publicUrl("/#website"),name:settings.brandName,url:publicUrl("/"),inLanguage:"en-IN",publisher:{"@id":publicUrl("/#organization")}}]};
}
export function jsonLd(value: unknown) { return JSON.stringify(value).replace(/</g,"\\u003c"); }

export function exhibitionSchema(stall: import("../types/stall").PublicStall, path: string) {
    if (!stall.seo?.eventEligible || stall.seo.noindex || stall.status === "completed" || !stall.name?.trim() || !stall.locationName?.trim() || !stall.address?.trim() || !stall.description?.trim() || stall.schedule.length !== 1) return null;
    const day = stall.schedule[0];
    const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date) || !time.test(day.startTime) || !time.test(day.endTime) || day.endTime <= day.startTime) return null;
    return {"@context":"https://schema.org","@type":"Event",name:stall.name,url:publicUrl(path),description:seoDescription(stall.description),startDate:`${day.date}T${day.startTime}:00+05:30`,endDate:`${day.date}T${day.endTime}:00+05:30`,eventStatus:"https://schema.org/EventScheduled",eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{"@type":"Place",name:stall.locationName,address:{"@type":"PostalAddress",streetAddress:stall.address,addressCountry:"IN"}}};
}
