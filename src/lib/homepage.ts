import defaults from './homepageDefaults.json';
import { publicJson } from './seo';
import type { Product } from '@/types/product';
import { hasValidSellPrice } from './productPricing';
export type HomepageSettings = Omit<typeof defaults,'categories'|'featuredProductIds'|'heroProductIds'> & {categories:{id:string;image:string}[];featuredProductIds:string[];heroProductIds:string[]};
export const defaultHomepage:HomepageSettings=defaults;
export type HomeCategory={id:string;name:string;image:string|null;count?:number};
export async function getHomepage():Promise<HomepageSettings>{try{const {values}=await publicJson<{values:HomepageSettings}>('/seo/homepage');return {...defaultHomepage,...values};}catch{return defaultHomepage;}}
export function eligibleHomeProducts(products:Product[],max?:number){return products.filter(p=>p._id&&p.isAvailableForSale!==false&&Number(p.sellStockQuantity)>0&&hasValidSellPrice(p.latestSalePrice)&&(max===undefined||Number(p.latestSalePrice?.discountedPrice)<=max));}
export function activePromotion(p:HomepageSettings['promotion'],today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())){return Boolean(p.title&&p.collectionSlug&&(!p.startsAt||p.startsAt<=today)&&(!p.endsAt||p.endsAt>=today));}
