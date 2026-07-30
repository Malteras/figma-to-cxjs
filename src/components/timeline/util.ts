import { TimelineItem, TimelineMod, TimelineRecord } from "./model";

/** Map a resolved `mod` to its registered DS glyph name. */
const MOD_ICON: Record<TimelineMod, string> = {
    success: "check",
    error: "close", // the DS row's plain ✕ — the existing DS `close` glyph
    warning: "circle",
    default: "clock",
};

/**
 * Resolve the raw `items` into render records: assign a stable key + index, default the
 * `mod` to `"default"`, pick its glyph, default the connector line (drawn on every row but
 * the last unless overridden), and flag `detail`/`date` presence. Pure — no store access.
 */
export function buildRecords(items: TimelineItem[]): TimelineRecord[] {
    const lastIdx = items.length - 1;
    return items.map((item, i) => {
        const mod: TimelineMod = item.mod ?? "default";
        return {
            ...item,
            id: "t" + i,
            index: i,
            mod,
            icon: MOD_ICON[mod],
            line: item.line ?? i < lastIdx,
            hasDetail: !!item.detail,
            hasDate: !!item.date,
        };
    });
}
