import {getJournal} from '@/lib/journal';
import {getCollections} from '@/lib/collections';
import type {Product} from '@/types/product';
import type {Hamper} from '@/lib/hampers';
import type {Theme} from '@/components/HomeCollections';
import {publicJson} from '@/lib/seo';
import {activePromotion,type HomepageSettings,type HomeCategory} from '@/lib/homepage';
import {fetchPublicStalls} from '@/lib/stalls';
const loadProducts=(path:string)=>publicJson<{productData:Product[]}>(path).then(r=>r.productData||[]).catch(()=>[]);
export async function loadHomeCatalogue(settings:HomepageSettings,categories:HomeCategory[]){
 const enabled=(id:string)=>settings.sections.some(s=>s.id===id&&s.enabled);
 const showProducts=enabled('products');const showCategories=enabled('categories');
 const [featured,newest,budget,hampers,themes,collections,articles,stalls]=await Promise.all([
  showProducts||showCategories?loadProducts('/product/sell/top_products'):[],
  showProducts||showCategories?loadProducts('/product/sell?homeView=newest&page=1&limit=12'):[],
  showProducts?loadProducts('/product/sell?homeView=budget&page=1&limit=12'):[],
  enabled('hampers')?publicJson<{data:Hamper[]}>('/hamper/sell?page=1&limit=8').then(r=>r.data).catch(()=>undefined):[],
  enabled('collections')?publicJson<{themeData:Theme[]}>('/theme/top_themes').then(r=>r.themeData).catch(()=>undefined):[],
  enabled('collections')||enabled('occasions')||activePromotion(settings.promotion)?getCollections().catch(()=>[]):[],
  enabled('journal')?getJournal().then(r=>r.data.filter(a=>a.featured).slice(0,3)).catch(()=>[]):[],
  enabled('exhibitions')?fetchPublicStalls().catch(()=>[]):[],
 ]);
 let products=featured;
 if(showProducts&&settings.featuredProductIds.length){const custom=await loadProducts(`/product/sell?ids=${settings.featuredProductIds.join(',')}&limit=16`);const ordered=settings.featuredProductIds.flatMap(id=>custom.filter(p=>p._id===id));const seen=new Set(ordered.map(p=>p._id));products=[...ordered,...featured.filter(p=>!seen.has(p._id))];}
 const upcoming=stalls.filter(s=>s.status!=='completed').sort((a,b)=>Number(b.status==='ongoing')-Number(a.status==='ongoing')||a.startDate.localeCompare(b.startDate))[0];
 return {initialProducts:products,newest,budget,categories,initialHampers:hampers,initialThemes:themes,initialCollections:collections,articles,upcoming,promotionActive:activePromotion(settings.promotion)};
}
export async function loadHomeIntro(settings:HomepageSettings, suppliedCategories?:HomeCategory[]){
 const categories=suppliedCategories??await loadHomeCategories();
 const ids=settings.heroProductIds||[];
 const selected=ids.length&&!settings.heroImage?await loadProducts(`/product/home/banner?ids=${encodeURIComponent(ids.join(','))}`):[];
 const bannerProducts=ids.flatMap(id=>selected.filter(p=>p._id===id&&p.productImage));
 return {categories,bannerProducts};
}
export function loadHomeCategories(){return publicJson<{categories:HomeCategory[]}>('/product/home/categories',60).then(r=>r.categories||[]).catch(()=>[]);}
