"use client";

import React from "react";

type Props = {
    page: number;
    totalPages: number;
    onPageChange: (p: number) => void;
    maxVisible?: number;
    pageHref?: (page: number) => string;
};

export default function Pagination({
    page,
    totalPages,
    onPageChange,
    maxVisible = 8,
    pageHref,
}: Props) {
    const canPrev = page > 1;
    const canNext = page < totalPages;

    const go = (p: number) => {
        const next = Math.max(1, Math.min(totalPages, p));
        if (next !== page) onPageChange(next);
    };

    const range = (): number[] => {
        const visible = Math.min(maxVisible, totalPages);

        let start = page - Math.floor(visible / 2);
        start = Math.max(
            1,
            Math.min(start, Math.max(1, totalPages - visible + 1)),
        );

        return Array.from({ length: visible }, (_, i) => start + i);
    };

    const PageControl = ({target, disabled, children, className, current}: {target: number; disabled?: boolean; children: React.ReactNode; className: string; current?: "page"}) => pageHref && !disabled ? <a href={pageHref(target)} className={className} aria-current={current} onClick={event => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); go(target); } }}>{children}</a> : <button type="button" disabled={disabled} className={className} aria-current={current} onClick={() => go(target)}>{children}</button>;
    const pages = range();
    const firstVisible = pages[0];
    const lastVisible = pages[pages.length - 1];

    return (
        <>
            {/* Mobile Pagination */}
            <nav
                className="flex items-center justify-between gap-3 md:hidden"
                aria-label="Pagination"
            >
                <PageControl
                    target={page - 1}
                    disabled={!canPrev}
                    className={`px-4 py-2 rounded-md text-sm border ${
                        canPrev
                            ? "bg-white border-slate-200"
                            : "text-slate-300 border-slate-100"
                    }`}
                >
                    ← Prev
                </PageControl>

                <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                    Page {page} of {totalPages}
                </span>

                <PageControl
                    target={page + 1}
                    disabled={!canNext}
                    className={`px-4 py-2 rounded-md text-sm border ${
                        canNext
                            ? "bg-white border-slate-200"
                            : "text-slate-300 border-slate-100"
                    }`}
                >
                    Next →
                </PageControl>
            </nav>

            {/* Desktop Pagination */}
            <nav
                className="hidden md:inline-flex items-center gap-2"
                aria-label="Pagination"
            >
                <PageControl
                    target={page - 1}
                    disabled={!canPrev}
                    className={`px-3 py-1 rounded-md text-sm ${
                        canPrev
                            ? "bg-white border border-slate-200"
                            : "text-slate-300"
                    }`}
                >
                    Prev
                </PageControl>

                {firstVisible > 1 && (
                    <>
                        <PageControl
                            target={1}
                            className={`px-3 py-1 rounded-md text-sm ${
                                page === 1
                                    ? "bg-[#065975] text-white"
                                    : "bg-white border border-slate-200"
                            }`}
                        >
                            1
                        </PageControl>

                        {firstVisible > 2 && (
                            <span className="px-2 text-sm text-slate-400">
                                …
                            </span>
                        )}
                    </>
                )}

                {pages.map((p) => (
                    <PageControl
                        key={p}
                        target={p}
                        current={p === page ? "page" : undefined}
                        className={`px-3 py-1 rounded-md text-sm ${
                            p === page
                                ? "bg-[#065975] text-white"
                                : "bg-white border border-slate-200"
                        }`}
                    >
                        {p}
                    </PageControl>
                ))}

                {lastVisible < totalPages && (
                    <>
                        {lastVisible < totalPages - 1 && (
                            <span className="px-2 text-sm text-slate-400">
                                …
                            </span>
                        )}

                        <PageControl
                            target={totalPages}
                            className={`px-3 py-1 rounded-md text-sm ${
                                page === totalPages
                                    ? "bg-[#065975] text-white"
                                    : "bg-white border border-slate-200"
                            }`}
                        >
                            {totalPages}
                        </PageControl>
                    </>
                )}

                <PageControl
                    target={page + 1}
                    disabled={!canNext}
                    className={`px-3 py-1 rounded-md text-sm ${
                        canNext
                            ? "bg-white border border-slate-200"
                            : "text-slate-300"
                    }`}
                >
                    Next
                </PageControl>
            </nav>
        </>
    );
}