
import { getWebsiteSeo } from "@/lib/websiteSeoSettings";
import { relatedCollections } from "@/lib/collections";
import { RelatedCollectionLinks } from "@/components/CollectionCards";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import HamperDetailClient from "@/components/HamperDetailClient";
import type { Hamper } from "@/lib/hampers";
import {
    pageMetadata,
    seoDescription,
    productSchema,
    breadcrumbSchema,
} from "@/lib/detailSeo";
import { JsonLd } from "@/components/SeoMarkup";
import {
    publicJson,
    PublicApiError,
    detailPath,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const get = cache(async (slug: string) => {
    try {
        const { hamper } = await publicJson<{ hamper: Hamper }>(
            `/hamper/sell/${
                /^[a-f0-9]{24}$/i.test(slug) ? "" : "slug/"
            }${encodeURIComponent(slug)}`
        );

        if (!hamper) {
            throw new Error("Invalid hamper payload");
        }

        return hamper;
    } catch (error) {
        if (
            error instanceof PublicApiError &&
            error.status === 404
        ) {
            notFound();
        }

        throw error;
    }
});

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
};

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const { slug } = await params;

    const [h, settings] = await Promise.all([
        get(slug),
        getWebsiteSeo(),
    ]);

    const title =
        h.seo?.metaTitle?.trim() ||
        `${h.hamperName} | ${settings.brandName}`;

    const description = seoDescription(
        h.seo?.metaDescription,
        h.shortDescription,
        h.longDescription,
        `Explore ${h.hamperName}, a curated gift from ${settings.brandName}.`
    );

    return pageMetadata({
        title,
        description,
        path: detailPath(
            "hampers",
            h.seo?.slug || h.hamperId
        ),
        image: h.hamperImage,
        noindex: h.seo?.noindex === true,
        settings,
    });
}

export default async function Page({
    params,
    searchParams,
}: Props) {
    const { slug } = await params;

    const [h, settings] = await Promise.all([
        get(slug),
        getWebsiteSeo(),
    ]);

    if (h.seo?.slug && slug !== h.seo.slug) {
        const q = new URLSearchParams();

        for (const [k, v] of Object.entries(
            await searchParams
        )) {
            if (Array.isArray(v)) {
                v.forEach((x) => q.append(k, x));
            } else if (v !== undefined) {
                q.append(k, v);
            }
        }

        permanentRedirect(
            detailPath("hampers", h.seo.slug) +
                (q.size ? `?${q}` : "")
        );
    }

    const path = detailPath(
        "hampers",
        h.seo?.slug || h.hamperId
    );

    const crumbs = [
        { name: "Home", path: "/" },
        { name: "Gift hampers", path: "/hampers" },
        { name: h.hamperName, path },
    ];

    const schema = productSchema({
        brand: settings.brandName,
        name: h.hamperName,
        description: seoDescription(
            h.shortDescription,
            h.longDescription,
            h.seo?.metaDescription
        ),
        path,
        images: [h.hamperImage],
        sku: h.hamperNumber,
        price: h.price,
        available:
            h.isAvailableForSale &&
            h.maxOrderQuantity > 0,
    });

    const related = await publicJson<{ data: Hamper[] }>(
        `/hamper/sell/${encodeURIComponent(
            h.hamperId
        )}/related`
    )
        .then((r) => r.data)
        .catch(() => []);

    const collections = await relatedCollections(
        "hamper",
        String(h.hamperId)
    ).catch(() => []);

    return (
        <>
            <JsonLd value={schema} />
            <JsonLd value={breadcrumbSchema(crumbs)} />

            <HamperDetailClient
                key={h.hamperId}
                initial={h}
                related={related}
            />

            <RelatedCollectionLinks items={collections} />
        </>
    );
}