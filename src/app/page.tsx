import {Suspense} from "react";
import HomeIntro from "@/components/HomeIntro";
import {getJournal} from "@/lib/journal";
import {HomeJournal} from "@/components/JournalCards";
import {getWebsiteSeo} from "@/lib/websiteSeoSettings";
import { getCollections } from "@/lib/collections";
import HomePageClient from "@/components/HomePageClient";
import type { Product } from "@/types/product";
import type { Hamper } from "@/lib/hampers";
import type { Theme } from "@/components/HomeCollections";
import { pageMetadata, configuredBrandSchema } from "@/lib/detailSeo";
import { JsonLd } from "@/components/SeoMarkup";
import { publicJson } from "@/lib/seo";
export const dynamic = "force-dynamic";
export async function generateMetadata(){const settings=await getWebsiteSeo();return pageMetadata({title:settings.homeTitle,description:settings.homeDescription,path:"/",image:settings.sharingImage,settings});}
async function HomeCatalogue() {
    const [products, hampers, themes, collections] = await Promise.all([
        publicJson<{productData: Product[]}>("/product/sell/top_products").then(r=>r.productData).catch(()=>undefined),
        publicJson<{data: Hamper[]}>("/hamper/sell?page=1&limit=8").then(r=>r.data).catch(()=>undefined),
        publicJson<{themeData: Theme[]}>("/theme/top_themes").then(r=>r.themeData).catch(()=>undefined),
        getCollections().catch(()=>[]),
    ]);
    return <HomePageClient initialProducts={products} initialHampers={hampers} initialThemes={themes} initialCollections={collections} />;
}

async function FeaturedJournal() {
    const articles = await getJournal().then(r=>r.data.filter(a=>a.featured).slice(0,3)).catch(()=>[]);
    return <HomeJournal articles={articles}/>;
}
async function HomeBrand() {
    return <JsonLd value={configuredBrandSchema(await getWebsiteSeo())}/>;
}
export default function HomePage() {
    return <>
        <div className="boutique-home">
            <HomeIntro />
            <Suspense fallback={<section aria-busy="true" aria-label="Loading handmade gifts" className="boutique-home-section"><h2 className="site-section-title mb-5">Little things to love</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[0,1,2,3].map(i=><div key={i} className="aspect-[3/4] rounded-2xl bg-[#eefafc] animate-pulse"/>)}</div></section>}>
                <HomeCatalogue />
            </Suspense>
        </div>
        <Suspense fallback={null}><FeaturedJournal /></Suspense>
        <Suspense fallback={null}><HomeBrand /></Suspense>
    </>;
}
