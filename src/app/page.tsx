import HomePageClient from "@/components/HomePageClient";
import type { Product } from "@/types/product";
import type { Hamper } from "@/lib/hampers";
import type { Theme } from "@/components/HomeCollections";
import { publicJson, publicUrl } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: publicUrl("/") } };
export default async function HomePage() {
    const [products, hampers, themes] = await Promise.all([
        publicJson<{productData: Product[]}>("/product/sell/top_products").then(r=>r.productData).catch(()=>undefined),
        publicJson<{data: Hamper[]}>("/hamper/sell?page=1&limit=8").then(r=>r.data).catch(()=>undefined),
        publicJson<{themeData: Theme[]}>("/theme/top_themes").then(r=>r.themeData).catch(()=>undefined),
    ]);
    return <HomePageClient initialProducts={products} initialHampers={hampers} initialThemes={themes} />;
}
