import {defaultHomepage,type HomepageSettings} from './homepage';
// Only portable image paths, limited catalogue IDs and plain text are accepted.
// The draft is not saved; empty text is allowed while editing.
function record(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid draft settings');return value as Record<string,unknown>;}
function text(value:unknown,max:number):string{if(typeof value!=='string'||value.length>max)throw Error('Invalid draft text');return value.trim();}
function image(value:unknown){const v=text(value,500);if(v&&(!/^\/(?:uploads\/|images\/)[a-zA-Z0-9_./% -]+\.(?:webp|png|jpe?g)$/i.test(v)||/(?:\.\.|%2e|%2f|%5c|\/\/)/i.test(v)))throw Error('Use a valid /uploads/ or /images/ image path.');return v;}
function id(value:unknown){if(typeof value!=='string'||! /^[a-f0-9]{24}$/i.test(value))throw Error('Invalid catalogue ID');return value.toLowerCase();}
function list<T>(value:unknown,max:number,convert:(v:unknown)=>T):T[]{if(!Array.isArray(value)||value.length>max)throw Error('Invalid draft list');return value.map(convert);}
function slug(value:unknown){const v=text(value,160);if(v&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))throw Error('Invalid collection slug');return v;}
function date(value:unknown){const v=text(value,10);if(v&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))throw Error('Invalid promotion date');return v;}
export function validateHomepageDraft(value:unknown):HomepageSettings{
 const v=record(value), out=structuredClone(defaultHomepage);
 for(const key of Object.keys(defaultHomepage) as (keyof HomepageSettings)[]){if(typeof defaultHomepage[key]!=='string')continue;Object.assign(out,{[key]:key.endsWith('Image')?image(v[key]):text(v[key],key.endsWith('Description')?600:120)});}
 const validSections=new Set(defaultHomepage.sections.map(s=>s.id));
 out.sections=list(v.sections,validSections.size,x=>{const s=record(x);if(typeof s.id!=='string'||!validSections.has(s.id)||typeof s.enabled!=='boolean')throw Error('Invalid homepage section');return {id:s.id,enabled:s.enabled};});
 if(out.sections.length!==validSections.size||new Set(out.sections.map(s=>s.id)).size!==validSections.size)throw Error('Each homepage section must occur once.');
 out.categories=list(v.categories,24,x=>{const c=record(x);return {id:id(c.id),image:image(c.image)};});
 out.heroProductIds=list(v.heroProductIds??[],8,id);out.featuredProductIds=list(v.featuredProductIds,16,id);
 for(const ids of [out.heroProductIds,out.featuredProductIds,out.categories.map(c=>c.id)])if(new Set(ids).size!==ids.length)throw Error('Duplicate catalogue selection');
 out.occasions=list(v.occasions,8,x=>{const o=record(x);return {title:text(o.title,80),query:text(o.query,80),collectionSlug:slug(o.collectionSlug),image:image(o.image)};});
 const p=record(v.promotion);out.promotion={title:text(p.title,120),description:text(p.description,300),collectionSlug:slug(p.collectionSlug),image:image(p.image),startsAt:date(p.startsAt),endsAt:date(p.endsAt)};
 return out;
}
