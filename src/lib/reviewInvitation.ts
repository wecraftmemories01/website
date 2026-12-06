/** Keep private invitation codes out of the request URL and analytics. */
export const REVIEW_HISTORY_KEY = 'wcm_review_invitation';
export function parseReviewCode(value: unknown): string {
    if (typeof value !== 'string') return '';
    const raw = value.trim();
    const code = raw.includes('#') ? raw.slice(raw.lastIndexOf('#') + 1) : raw;
    return /^[a-f0-9]{64}$/.test(code) ? code : '';
}
export function resolveReviewCode(hash: string, saved: unknown): string {
    // A new or malformed fragment must not silently use another customer's code.
    return hash ? parseReviewCode(hash) : parseReviewCode(saved);
}
