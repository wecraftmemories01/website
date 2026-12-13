import type { JournalBlock } from '@/lib/journal';

/** Stable within the published article, including repeated or non-Latin headings. */
export const journalHeadingId = (index: number) => `journal-section-${index + 1}`;

export function journalReadingGuide(blocks: JournalBlock[]) {
    const headings = blocks.flatMap((block, index) =>
        block.type === 'heading' && block.text.trim()
            ? [{ id: journalHeadingId(index), text: block.text.trim() }]
            : [],
    );
    const words = blocks.reduce((count, block) => {
        const text = block.text.trim();
        return count + (text ? text.split(/\s+/u).length : 0);
    }, 0);
    return { headings, minutes: words ? Math.max(1, Math.ceil(words / 200)) : 0 };
}
