import { publicImageUrl } from "./publicImageUrl";

export const RECENT_PRODUCTS_KEY = "wcm_recent_products";
const HISTORY_LIMIT = 6;
const PLACEHOLDER = "/no-image-placeholder.png";

export type RecentProduct = {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
    images?: string[];
};

type RecentProductInput = {
    id: string;
    name: string;
    slug?: string;
    image?: string | null;
    images?: readonly string[];
};

// Use the same normalizer as the main product gallery. Old history may contain
// relative paths, HTTP API URLs, or a missing primary photo.
export function recentImageCandidates(image: unknown, gallery: unknown = []): string[] {
    const inputs = [image, ...(Array.isArray(gallery) ? gallery : [])];
    const urls = inputs.flatMap(value => {
        if (typeof value !== "string") return [];
        const url = publicImageUrl(value);
        if (!url || /^blob:/i.test(url) || url.split(/[?#]/)[0].endsWith(PLACEHOLDER)) return [];
        return [url];
    });
    return [...new Set(urls)];
}

export function makeRecentProduct(input: RecentProductInput): RecentProduct {
    const images = recentImageCandidates(input.image, input.images);
    return { id: input.id, name: input.name, slug: input.slug || input.id,
        image: images[0] ?? null, images };
}

export function readRecentProducts(raw: string | null): RecentProduct[] {
    try {
        const rows: unknown = JSON.parse(raw || "[]");
        if (!Array.isArray(rows)) return [];
        const seen = new Set<string>();
        const result: RecentProduct[] = [];
        for (const row of rows) {
            if (!row || typeof row.id !== "string" || !row.id || typeof row.name !== "string" || seen.has(row.id)) continue;
            seen.add(row.id);
            result.push(makeRecentProduct({id: row.id, name: row.name,
                slug: typeof row.slug === "string" ? row.slug : row.id,
                image: row.image, images: row.images}));
            if (result.length === HISTORY_LIMIT) break;
        }
        return result;
    } catch { return []; }
}

export function recordRecentProduct(history: RecentProduct[], product: RecentProduct): RecentProduct[] {
    return [product, ...history.filter(row => row.id !== product.id)].slice(0, HISTORY_LIMIT);
}

// Do not reorder history or reinsert an entry removed while a request was in flight.
export function repairRecentProduct(history: RecentProduct[], product: RecentProduct): RecentProduct[] {
    return history.map(row => row.id === product.id ? product : row);
}

type ProductDetails = {
    _id?: unknown;
    productName?: unknown;
    seoSlug?: unknown;
    productImage?: unknown;
    productImages?: {imagePath?: unknown}[];
};

export function recentProductFromDetails(id: string, data: ProductDetails | null | undefined): RecentProduct | null {
    if (!data || data._id !== id || typeof data.productName !== "string") return null;
    const gallery = Array.isArray(data.productImages) ? data.productImages.map(photo => photo?.imagePath) : [];
    const images = recentImageCandidates(data.productImage, gallery);
    return makeRecentProduct({id, name: data.productName, slug: typeof data.seoSlug === "string" ? data.seoSlug : id, images});
}
