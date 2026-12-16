import {Suspense} from 'react';
import HomeIntro from '@/components/HomeIntro';
import {getWebsiteSeo} from '@/lib/websiteSeoSettings';
import HomePageClient from '@/components/HomePageClient';
import {pageMetadata,configuredBrandSchema} from '@/lib/detailSeo';
import {JsonLd} from '@/components/SeoMarkup';
import {getHomepage,type HomepageSettings,type HomeCategory} from '@/lib/homepage';
import {loadHomeCategories,loadHomeIntro,loadHomeCatalogue} from '@/lib/homepageData';
import './homepage.css';
export const dynamic='force-dynamic';
export async function generateMetadata(){const settings=await getWebsiteSeo();return pageMetadata({title:settings.homeTitle,description:settings.homeDescription,path:'/',image:settings.sharingImage,settings});}
async function HomeCatalogue({settings,categories}:{settings:HomepageSettings;categories:HomeCategory[]}){
 return <HomePageClient settings={settings} {...await loadHomeCatalogue(settings,categories)}/>;
}
async function HomeBrand(){return <JsonLd value={configuredBrandSchema(await getWebsiteSeo())}/>;}
export default async function HomePage(){const [settings,categories]=await Promise.all([getHomepage(),loadHomeCategories()]);const {bannerProducts}=await loadHomeIntro(settings,categories);return <><div className="boutique-home home-editorial"><HomeIntro settings={settings} photos={categories} bannerProducts={bannerProducts}/><Suspense fallback={<div aria-busy="true" aria-label="Loading handmade gifts" className="home-product-grid">{[0,1,2,3].map(i=><div key={i} className="aspect-[3/4] rounded-xl bg-[#f4ede4] animate-pulse"/>)}</div>}><HomeCatalogue settings={settings} categories={categories}/></Suspense></div><Suspense fallback={null}><HomeBrand/></Suspense></>;}
