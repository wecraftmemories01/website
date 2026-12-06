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
export default async function HomePage() {
    const [products, hampers, themes, collections, settings, articles] = await Promise.all([
        publicJson<{productData: Product[]}>("/product/sell/top_products").then(r=>r.productData).catch(()=>undefined),
        publicJson<{data: Hamper[]}>("/hamper/sell?page=1&limit=8").then(r=>r.data).catch(()=>undefined),
        publicJson<{themeData: Theme[]}>("/theme/top_themes").then(r=>r.themeData).catch(()=>undefined),
        getCollections().catch(()=>[]),
        getWebsiteSeo(),
        getJournal().then(r=>r.data.filter(a=>a.featured).slice(0,3)).catch(()=>[]),
    ]);
    return <><JsonLd value={configuredBrandSchema(settings)}/><HomePageClient initialProducts={products} initialHampers={hampers} initialThemes={themes} initialCollections={collections} /><HomeJournal articles={articles}/></>;
}
