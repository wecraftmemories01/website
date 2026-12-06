import "./product-details.css";
import React from "react";
import { cache } from "react";
import { publicJson, PublicApiError, cleanDescription, detailPath } from "@/lib/seo";
import { hasValidSellPrice } from "@/lib/productPricing";
import { notFound, permanentRedirect } from "next/navigation";
import ProductClient from "../../../components/ProductDetails";
import { publicImageUrl } from "@/lib/publicImageUrl";

export const dynamic = "force-dynamic";

const SITE_ORIGIN = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://wecraftmemories.com"
).replace(/\/+$/, "");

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

    const product = await fetchProduct(slug);

    if (!product) {
        return {
            title: "Product | WeCraftMemories",
            description: "Handmade crochet products by WeCraftMemories",
        };
    }

    const canonicalUrl =
        `${SITE_ORIGIN}/products/${encodeURIComponent(product.seoSlug || product._id || slug)}`;
    const image = publicImageUrl(product.productImage);

    return {
        title: product.seoMetaTitle?.trim() || `${product.productName} | We Craft Memories`,

        description: cleanDescription(product.seoMetaDescription) || cleanDescription(product.shortDescription) || `Shop ${product.productName} at We Craft Memories.`,

        alternates: { canonical: canonicalUrl },

        openGraph: {
            url: canonicalUrl,
            siteName: "We Craft Memories",
            title: product.seoMetaTitle?.trim() || `${product.productName} | We Craft Memories`,

            description: cleanDescription(product.seoMetaDescription) || cleanDescription(product.shortDescription) || `Shop ${product.productName} at We Craft Memories.`,

            images: image ? [{ url: image }] : [],

            type: "website",
        },

        twitter: {
            card: "summary_large_image",
            title: product.seoMetaTitle?.trim() || `${product.productName} | We Craft Memories`,

            description: cleanDescription(product.seoMetaDescription) || cleanDescription(product.shortDescription) || `Shop ${product.productName} at We Craft Memories.`,

            images: image ? [{ url: image }] : [],
        },
    };
}

export default async function Page({
    params, searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string,string|string[]|undefined>>;
}) {
    const { slug } = await params;

    const productData = await fetchProduct(slug);

    if (!productData) notFound();
    if (productData.seoSlug && productData.seoSlug !== slug) {
        const q = new URLSearchParams(); for (const [k,v] of Object.entries(await searchParams)) { if (Array.isArray(v)) v.forEach(x=>q.append(k,x)); else if (v !== undefined) q.append(k,v); }
        permanentRedirect(detailPath("products",productData.seoSlug)+(q.size?`?${q}`:""));
    }

    const canonicalUrl =
        `${SITE_ORIGIN}/products/${encodeURIComponent(productData.seoSlug || productData._id || slug)}`;
    const productImage = publicImageUrl(productData.productImage);

    const productSchema = {
        "@context": "https://schema.org",
        "@type": "Product",

        name: productData.productName,

        image: productImage ? [productImage] : [],

        description: cleanDescription(productData.shortDescription),

        sku: String(productData.productNumber),

        brand: {
            "@type": "Brand",
            name: "WeCraftMemories",
        },

        ...(hasValidSellPrice(productData.salePrice) ? { offers: {
            "@type": "Offer",

            price:
                productData.salePrice?.discountedPrice ??
                productData.salePrice?.actualPrice,

            priceCurrency: "INR",

            availability:
                productData.isAvailableForSale === true && productData.sellStockQuantity > 0
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",

            url: canonicalUrl,
        }} : {}),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(productSchema).replace(
                        /</g,
                        "\\u003c",
                    ),
                }}
            />

            <ProductClient key={productData._id} product={productData} />
        </>
    );
}