import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Timeline** — the Telco DS "Vertical wizard" activity/event log
 * (file `YNlF4oqlgUjnRPRW7AWVZg`, section `1789:8595`: the `Vertical wizard` row set
 * `3394:7474`, `Mod = Success | Error | Warning | Default`, assembled by the vertical
 * `Wizard` container `3400:108`).
 *
 * **Named `Timeline`, not "Wizard".** The DS files this under "Wizard" (vertical
 * orientation), but structurally it is NOT a step-wizard — it is a vertical event log:
 * each row is an independent, self-contained status entry (its own `Mod` + timestamp), a
 * connector line joins them, and there is no "current step" pointer. So it is named after
 * its real behaviour everywhere, catalog nav included; the DS wording is mentioned only in
 * the showcase blurb so the DS name stays searchable. (The DS's *horizontal* Wizard — a
 * real progress stepper — is the separate `Wizard` component.)
 *
 * **Kind-3 (custom component).** cx ships no Timeline / Steps / activity-feed widget, and
 * it is pure presentation, so it is a standalone `createFunctionalComponent`: a vertical
 * `Repeater` of rows, each a round status badge + a connector line + heading/detail + a
 * right-aligned timestamp.
 *
 * **Data-driven (`items` array + `Repeater`).** Rows are homogeneous event data, and the
 * component owns two rules the DS encodes positionally: each row's status glyph is picked
 * from its `mod`, and the connector line is drawn on every row except the last (unless the
 * row overrides it).
 *
 * **`mod` is genuine per-row DATA, not a Figma authoring artifact** (contrast the
 * `Wizard`, whose `State` collapses to one `activeStep`): every event carries its own
 * outcome. The four DS mods map to a tinted badge (`{mod}/background-subtle` fill, glyph
 * in the mod's accent) + a same-tint connector line, and each to a distinct DS glyph:
 *  - `success` → **check** (`positive/background-subtle` chip, `positive/border` glyph)
 *  - `error`   → **close** ✕ (`danger/background-sublte` chip, `danger/border` glyph;
 *    reuses the DS `close` glyph — the DS row's plain "X")
 *  - `warning` → **circle** (`warrning/background-subtle` chip, `warrning/text` glyph)
 *  - `default` → **clock** (`strong/background-active` chip, `global/text` glyph)
 *
 * (DS token typos preserved in the layer: `warrning`, `danger/background-sublte`.)
 *
 * **Non-interactive (matches the DS).** A read-only log — no `State=Hover`/`Focus`, no
 * click target — so pitfalls P6 (mandatory hover/focus for *interactive* components) does
 * not apply; none is shipped and none is missing from the DS.
 */
export type TimelineMod = "success" | "error" | "warning" | "default";

export interface TimelineItem {
    /** bold heading (DS "Step Label"), `text/title/sm` */
    heading: string;
    /** sub-text (DS "Step Detail"); may contain newlines (rendered pre-line). Omit to hide */
    detail?: string;
    /** right-aligned timestamp (DS "Date"), e.g. "May 26, 2026 09:02". Omit to hide */
    date?: string;
    /** status of this event; defaults to `"default"` (pending/in-progress clock) */
    mod?: TimelineMod;
    /**
     * draw the connector line below this row. Defaults to `true` for every row except the
     * last (the DS `line` boolean); set `false` to end a segment early or `true` to keep it.
     */
    line?: boolean;
}

/** One rendered record — a `TimelineItem` with its mod/glyph/line/presence resolved. */
export interface TimelineRecord extends TimelineItem {
    /** stable Repeater key */
    id: string;
    /** the row's index in `items` */
    index: number;
    /** resolved status (defaults to `"default"`) — added as a state class */
    mod: TimelineMod;
    /** registered icon name for this mod (`check` / `close` / `circle` / `clock`) */
    icon: string;
    /** resolved connector-line flag */
    line: boolean;
    /** `detail` is non-empty */
    hasDetail: boolean;
    /** `date` is non-empty */
    hasDate: boolean;
}

export interface TimelineProps {
    /** the events, top → bottom */
    items: TimelineItem[];
    /** extra class on the `.timeline` root */
    className?: ClassProp;
}
