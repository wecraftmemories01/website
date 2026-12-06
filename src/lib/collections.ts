import type {Product} from '@/types/product';
import type {Hamper} from '@/lib/hampers';
import {publicJson,detailPath} from '@/lib/seo';
export type CollectionLink={name:string;slug:string};
export type Collection=CollectionLink&{description:string;content:string;image?:string|null;count:number;featured:boolean;navigation:boolean;listed:boolean;homeThemeId?:string;seo:{metaTitle?:string;metaDescription?:string;imageAlt?:string;noindex:boolean}};
export type CollectionItem={type:'product';data:Product}|{type:'hamper';data:Hamper};
export type CollectionDetail={collection:Collection;total:number;page:number;limit:number;items:CollectionItem[];related:CollectionLink[]};
export const collectionPath=(slug:string)=>detailPath('collections',slug);
export async function getCollections(){return (await publicJson<{data:Collection[]}>('/collections')).data;}
export async function relatedCollections(type:'product'|'hamper',id:string){return (await publicJson<{data:CollectionLink[]}>(`/collections/related/${type}/${encodeURIComponent(id)}`)).data;}
export function itemPath(item:CollectionItem){return item.type==='product'?detailPath('products',item.data.seoSlug||String(item.data._id)):detailPath('hampers',item.data.seo?.slug||item.data.hamperId);}
