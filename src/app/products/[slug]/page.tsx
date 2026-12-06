import {getWebsiteSeo} from "@/lib/websiteSeoSettings";
import {relatedCollections} from "@/lib/collections";
import {RelatedCollectionLinks} from "@/components/CollectionCards";
import "./product-details.css";
import { pageMetadata, seoDescription, productSchema, breadcrumbSchema } from "@/lib/detailSeo";
import { JsonLd } from "@/components/SeoMarkup";
import type { Product } from "@/types/product";
import { cache } from "react";
import { publicJson, PublicApiError, detailPath } from "@/lib/seo";
import { hasValidSellPrice } from "@/lib/productPricing";
import { notFound, permanentRedirect } from "next/navigation";
import ProductClient from "../../../components/ProductDetails";


export const dynamic = "force-dynamic";

const fetchProduct = cache(async (value: string) => {
    try {
        const {productData} = await publicJson<{productData: any}>(`/product/sell/${/^[a-f0-9]{24}$/i.test(value) ? "" : "slug/"}${encodeURIComponent(value)}`);
        if (!productData) throw new Error("Invalid product payload");
        return productData;
    } catch (error) { if (error instanceof PublicApiError && error.status === 404) notFound(); throw error; }
});

/* SEO metadata */
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    const [product,settings] = await Promise.all([fetchProduct(slug),getWebsiteSeo()]);

    return pageMetadata({title: product.seoMetaTitle?.trim() || `${product.productName} | ${settings.brandName}`,
        description:seoDescription(product.seoMetaDescription,product.shortDescription,product.longDescription,`Shop ${product.productName} at ${settings.brandName}.`),
        path:detailPath("products", product.seoSlug || product._id || slug),image:product.productImage,noindex:product.seoNoindex===true,settings});
}

export default async function Page({
    params, searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string,string|string[]|undefined>>;
}) {
    const { slug } = await params;

    const [productData, settings] = await Promise.all([fetchProduct(slug), getWebsiteSeo()]);

    if (!productData) notFound();
    if (productData.seoSlug && productData.seoSlug !== slug) {
        const q = new URLSearchParams(); for (const [k,v] of Object.entries(await searchParams)) { if (Array.isArray(v)) v.forEach(x=>q.append(k,x)); else if (v !== undefined) q.append(k,v); }
        permanentRedirect(detailPath("products",productData.seoSlug)+(q.size?`?${q}`:""));
    }

    const path = detailPath("products", productData.seoSlug || productData._id || slug);
    const schema = productSchema({brand:settings.brandName,name:productData.productName,description:seoDescription(productData.shortDescription,productData.longDescription,productData.seoMetaDescription),path,
        images:[productData.productImage,...(productData.productImages||[]).map((img:{imagePath?:string})=>img.imagePath)],sku:productData.productNumber,
        category:productData.categoryPublicName || productData.categoryName,color:productData.colors,
        price:hasValidSellPrice(productData.salePrice)?Number(productData.salePrice.discountedPrice):undefined,
        available:productData.isAvailableForSale===true && Number(productData.sellStockQuantity)>0});
    const crumbs=[{name:"Home",path:"/"},{name:"Shop",path:"/products"},{name:productData.productName,path}];
    const [recommendations, collections] = await Promise.all([
        publicJson<{recommendations:Product[]}>(`/product/sell/${encodeURIComponent(productData._id)}/recommendations`).then(r=>r.recommendations).catch(()=>undefined),
        relatedCollections("product",String(productData._id)).catch(()=>[]),
    ]);
    return <><JsonLd value={schema}/><JsonLd value={breadcrumbSchema(crumbs)}/><ProductClient key={productData._id} product={productData} initialRecommendations={recommendations}/><RelatedCollectionLinks items={collections}/></>;
}
