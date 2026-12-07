import { PublicApiError } from "./seo";
import type { PublicStall, StallStatus } from "@/types/stall";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/v1"
).replace(/\/+$/, "");

async function jsonOrThrow<T>(path: string, signal?: AbortSignal): Promise<T> {
    const base = typeof window === "undefined" && process.env.SEO_API_BASE ? process.env.SEO_API_BASE.replace(/\/+$/, "") : API_BASE;
    const response = await fetch(`${base}${path}`, {
        cache: "no-store",
        signal: signal ?? AbortSignal.timeout(15000),
    });
    if (!response.ok)
        throw new PublicApiError(response.status);
    return response.json() as Promise<T>;
}

export async function fetchPublicStalls(
    signal?: AbortSignal,
): Promise<PublicStall[]> {
    const data = await jsonOrThrow<{ ack: string; stalls?: PublicStall[] }>(
        "/stalls",
        signal,
    );
    if (data.ack !== "success" || !Array.isArray(data.stalls))
        throw new Error("Invalid stall response");
    return data.stalls.map((stall) => withCalendarStatus(stall));
}

export async function fetchPublicStall(
    id: string,
    signal?: AbortSignal,
): Promise<PublicStall> {
    const data = await jsonOrThrow<{ ack: string; stall?: PublicStall }>(
        `/stalls/${encodeURIComponent(id)}`,
        signal,
    );
    if (data.ack !== "success" || !data.stall)
        throw new Error("This stall isn't available right now.");
    return withCalendarStatus(data.stall);
}

/** Use the venue's local calendar day, and only dates actually scheduled.
 * Keep an explicit completed status from the API (admin closure). */
export function withCalendarStatus(stall: PublicStall, referenceDate = new Date()): PublicStall {
    const dates = scheduledDates(stall);
    if (!dates.length) {
        // A missing schedule is not evidence that a stall is happening today.
        return stall.status === "ongoing" ? { ...stall, status: "completed" } : stall;
    }
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(referenceDate);
    const get = (key: string) =>
        parts.find((part) => part.type === key)?.value || "";
    const today = `${get("year")}-${get("month")}-${get("day")}`;
    const status: StallStatus =
        stall.status === "completed" ? "completed" :
        dates.includes(today) ? "ongoing" :
        dates.some((date) => date > today) ? "upcoming" : "completed";
    return { ...stall, startDate: dates[0], endDate: dates[dates.length - 1], dayCount: dates.length, status };
}

function isCalendarDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function scheduledDates(stall: PublicStall): string[] {
    return [...new Set((stall.schedule ?? []).map((day) => day.date).filter(isCalendarDate))].sort();
}

function asUtcDate(date: string) {
    // Calendar-only dates must not shift for visitors in another timezone.
    return new Date(`${date}T12:00:00Z`);
}

export function formatStallDate(
    date: string,
    opts?: Intl.DateTimeFormatOptions,
) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
        ...opts,
    }).format(asUtcDate(date));
}

export function formatStallRange(stall: PublicStall) {
    const dates = scheduledDates(stall);
    if (!dates.length) return "Dates to be announced";
    // Combine consecutive dates only; never imply the stall runs on gap days.
    const ranges: { start: string; end: string }[] = [];
    for (const date of dates) {
        const previous = ranges[ranges.length - 1];
        if (previous && asUtcDate(date).getTime() - asUtcDate(previous.end).getTime() === 86_400_000) {
            previous.end = date;
        } else {
            ranges.push({ start: date, end: date });
        }
    }
    return ranges.map(({ start, end }) => start === end
        ? formatStallDate(start)
        : `${formatStallDate(start)} – ${formatStallDate(end)}`).join(", ");
}

export function formatStallTime(value: string) {
    const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
    if (!match) return value;
    const hours = Number(match[1]);
    if (hours > 23 || Number(match[2]) > 59) return value;
    return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? "PM" : "AM"}`;
}

export const STALL_STATUS: Record<
    StallStatus,
    { label: string; className: string }
> = {
    ongoing: {
        label: "Ongoing",
        className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    },
    upcoming: {
        label: "Upcoming",
        className: "bg-sky-50 text-sky-800 ring-sky-200",
    },
    completed: {
        label: "Past stall",
        className: "bg-stone-100 text-stone-700 ring-stone-200",
    },
};

export function stallMapUrl(stall: PublicStall): string | null {
    const place = [stall.locationName, stall.address]
        .filter(Boolean)
        .join(", ");
    return place
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
        : null;
}