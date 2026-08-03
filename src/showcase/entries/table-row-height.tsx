import { createFunctionalComponent } from "cx/ui";
import { Button, Grid } from "cx/widgets";

/**
 * Showcase entry for the **table row-height model** — a PROPOSAL study, not a DS
 * component. It renders the DS Table (cx `Grid`) under both height models at once so
 * the difference is visible rather than argued:
 *
 *  • **Content-driven (what we ship today).** `theme/maps/grid.scss` declares
 *    `padding: space/15 space/30` + `line-height: leading-lg` and the 36px row falls
 *    out of that arithmetic (6 + 24 + 6). Nothing declares a height, so the row is
 *    whatever the tallest cell content needs.
 *  • **Token-driven (proposed).** `mod="density-*"` (added in
 *    `theme/overrides/grid.scss`) declares the row height as a token and caps every
 *    in-row control at `row − space/20`. Content adapts to the row; the row never
 *    adapts to content.
 *
 * The DS supplies exactly two of the five ladder steps — `md` 36px (the default row,
 * measured on the composed Example `833:2473`) and `xs` 24px (Table Cell
 * `Mod=Compact`, `1932:3762`). `sm` / `lg` / `xl`, the control cap, and the
 * header/body height match are DEVIATIONS THIS BRANCH PROPOSES and must be signed off
 * before they are treated as DS truth — the open questions are listed at the bottom of
 * the page. Nothing in Figma was changed to build this.
 */
interface Interface {
    id: number;
    name: string;
    vlan: string;
    throughput: string;
}

interface Alert {
    id: number;
    alert: string;
    severity: string;
    owner: string;
}

const interfaces: Interface[] = [
    { id: 1, name: "ge-0/0/1", vlan: "vlan-104", throughput: "842 Mbps" },
    { id: 2, name: "ge-0/0/2", vlan: "vlan-104", throughput: "110 Mbps" },
    { id: 3, name: "ge-0/0/3", vlan: "vlan-220", throughput: "1.4 Gbps" },
    { id: 4, name: "xe-1/0/0", vlan: "vlan-018", throughput: "6.2 Gbps" },
    { id: 5, name: "xe-1/0/1", vlan: "vlan-018", throughput: "3.8 Gbps" },
];

const alerts: Alert[] = [
    { id: 1, alert: "Link flap", severity: "Critical", owner: "unassigned" },
    { id: 2, alert: "CPU > 85%", severity: "Warning", owner: "m.savic" },
    { id: 3, alert: "BGP reset", severity: "Critical", owner: "unassigned" },
    { id: 4, alert: "Cert expiry", severity: "Warning", owner: "j.tomic" },
    { id: 5, alert: "Disk 91%", severity: "Resolved", owner: "m.savic" },
];

/** Text-only columns — nothing in a cell is taller than the line box. */
const textColumns = [
    { header: "Interface", field: "name" },
    { header: "VLAN", field: "vlan" },
    { header: "Throughput", field: "throughput" },
];

/**
 * The same columns plus an action column. The buttons sit in a flex row so the cell's
 * content height is exactly the button height — not a baseline-aligned inline box,
 * which would add unpredictable descender space on top of the drift.
 */
const actionColumns = [
    { header: "Alert", field: "alert" },
    { header: "Severity", field: "severity" },
    { header: "Owner", field: "owner" },
    {
        header: "Action",
        items: (
            <div class="flex items-center gap-1">
                <Button text="Assign" />
                <Button mod="subtle" text="Open" />
            </div>
        ),
    },
];

export const TableRowHeightShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-10 max-w-6xl">
        <header class="flex flex-col gap-2">
            <h1 class="text-xl font-semibold text-global-text">
                Table row height — content-driven vs token-driven
            </h1>
            <p class="text-sm text-global-text-subtle">
                The question is not "how tall should a row be". It is{" "}
                <strong class="font-medium text-global-text">
                    which thing is allowed to decide the height
                </strong>
                . Today the tallest cell content decides. This page proposes that a
                token decides, and every in-row control is sized to fit inside it.
                Everything below is live — the left/right panels are the same widget
                with and without <code>mod="density-md"</code>.
            </p>
        </header>

        {/* ── 1. THE SIDE-BY-SIDE TEST ─────────────────────────────────────── */}
        <section class="flex flex-col gap-5">
            <div class="flex flex-col gap-1">
                <h2 class="text-sm font-semibold text-global-text">
                    1 · The side-by-side test
                </h2>
                <p class="text-sm text-global-text-subtle">
                    Row height never looks wrong in isolation — it looks wrong next to
                    another table, which is the normal case in a dashboard. Both
                    tables in each pair use identical{" "}
                    <code>space/15</code> (6px) vertical padding. Compare the two
                    tables in a pair left-to-right, then compare the pairs top-to-bottom.
                </p>
            </div>

            {/* current system */}
            <div class="flex flex-col gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                        Current — content-driven (no mod)
                    </span>
                    <span class="rounded-xs border border-danger-border bg-danger-background-sublte px-2 py-0.5 text-xs font-medium text-danger-text">
                        36px vs 46px · drifts 10px per row
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-5">
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <div class="border-b border-global-border px-3 py-2 text-xs font-medium uppercase tracking-wide text-global-text-subtle">
                            Interfaces — text only
                        </div>
                        <Grid
                            records={interfaces}
                            keyField="id"
                            columns={textColumns}
                            headerMode="plain"
                        />
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <div class="border-b border-global-border px-3 py-2 text-xs font-medium uppercase tracking-wide text-global-text-subtle">
                            Alerts — with an action column
                        </div>
                        <Grid
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>
                <p class="text-sm text-global-text-subtle">
                    The right table is taller because a 34px <code>Button</code> plus
                    12px of padding beats a 24px line box plus 12px of padding. The
                    padding is consistent; the rows are not.{" "}
                    <strong class="font-medium text-global-text">
                        Consistent padding does not produce consistent rows — only a
                        declared height does.
                    </strong>
                </p>
            </div>

            {/* proposed system */}
            <div class="flex flex-col gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                        Proposed — token-driven (<code>mod="density-md"</code>)
                    </span>
                    <span class="rounded-xs border border-positive-border bg-positive-background-subtle px-2 py-0.5 text-xs font-medium text-positive-text">
                        36px vs 36px · aligned by construction
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-5">
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <div class="border-b border-global-border px-3 py-2 text-xs font-medium uppercase tracking-wide text-global-text-subtle">
                            Interfaces — text only
                        </div>
                        <Grid
                            mod="density-md"
                            records={interfaces}
                            keyField="id"
                            columns={textColumns}
                            headerMode="plain"
                        />
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <div class="border-b border-global-border px-3 py-2 text-xs font-medium uppercase tracking-wide text-global-text-subtle">
                            Alerts — with an action column
                        </div>
                        <Grid
                            mod="density-md"
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>
                <p class="text-sm text-global-text-subtle">
                    Same 36px number, different owner. The row declares it; the button
                    is capped at 28px and centred, leaving 4px above and below. That
                    4px is not decoration — it is the tolerance that lets a control
                    gain a focus ring, or grow a pixel, without moving the row.
                </p>
            </div>
        </section>

        {/* ── 2. THE DENSITY LADDER ────────────────────────────────────────── */}
        <section class="flex flex-col gap-5">
            <div class="flex flex-col gap-1">
                <h2 class="text-sm font-semibold text-global-text">
                    2 · The density ladder
                </h2>
                <p class="text-sm text-global-text-subtle">
                    A declared row height only works if every control that can appear
                    in a cell has a variant that fits. Each step below caps its
                    controls at <code>row − space/20</code>. Two steps come from the
                    DS; three are proposals for it.
                </p>
            </div>

            <div class="flex flex-col gap-5">
                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                            xs · row 24px · no controls
                        </span>
                        <span class="rounded-xs border border-global-border bg-strong-background-active px-2 py-0.5 text-xs font-medium text-global-text-subtle">
                            in the DS — Table Cell Mod=Compact
                        </span>
                        <span class="rounded-xs border border-danger-border bg-danger-background-sublte px-2 py-0.5 text-xs font-medium text-danger-text">
                            read-only — a 16px control fails WCAG 2.5.8
                        </span>
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <Grid
                            mod="density-xs"
                            records={interfaces}
                            keyField="id"
                            columns={textColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                            sm · row 32px · control 24px
                        </span>
                        <span class="rounded-xs border border-warrning-border bg-warrning-background-subtle px-2 py-0.5 text-xs font-medium text-warrning-text">
                            proposed — not in the DS · at the 24×24 floor
                        </span>
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <Grid
                            mod="density-sm"
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                            md · row 36px · control 28px
                        </span>
                        <span class="rounded-xs border border-global-border bg-strong-background-active px-2 py-0.5 text-xs font-medium text-global-text-subtle">
                            in the DS — the default row
                        </span>
                        <span class="rounded-xs border border-positive-border bg-positive-background-subtle px-2 py-0.5 text-xs font-medium text-positive-text">
                            recommended default
                        </span>
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <Grid
                            mod="density-md"
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                            lg · row 40px · control 32px
                        </span>
                        <span class="rounded-xs border border-warrning-border bg-warrning-background-subtle px-2 py-0.5 text-xs font-medium text-warrning-text">
                            proposed — not in the DS
                        </span>
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <Grid
                            mod="density-lg"
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-global-text">
                            xl · row 48px · control 40px
                        </span>
                        <span class="rounded-xs border border-warrning-border bg-warrning-background-subtle px-2 py-0.5 text-xs font-medium text-warrning-text">
                            proposed — not in the DS · touch-friendly
                        </span>
                    </div>
                    <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                        <Grid
                            mod="density-xl"
                            records={alerts}
                            keyField="id"
                            columns={actionColumns}
                            headerMode="plain"
                        />
                    </div>
                </div>
            </div>

            <p class="text-sm text-global-text-subtle">
                Below a 32px row the control would have to drop under 24px, which
                collides with the WCAG 2.5.8 minimum target size — and three buttons in
                an action column sit too close together to use the spacing exception.{" "}
                <strong class="font-medium text-global-text">
                    32px is the practical floor for a row that carries controls
                </strong>
                , which is why <code>density-xs</code> ships no control cap at all: a
                button dropped into a 24px row grows the row instead of silently
                shrinking below the floor.
            </p>
        </section>

        {/* ── 3. DECISION LOG ──────────────────────────────────────────────── */}
        <section class="flex flex-col gap-5">
            <div class="flex flex-col gap-1">
                <h2 class="text-sm font-semibold text-global-text">
                    3 · Every decision, current vs proposed
                </h2>
                <p class="text-sm text-global-text-subtle">
                    Five changes. Each one is small; the order between them is the
                    whole point.
                </p>
            </div>

            <div class="flex flex-col gap-3">
                <div class="flex flex-col gap-2 rounded-md border border-global-border bg-surface-background p-4">
                    <h3 class="text-sm font-semibold text-global-text">
                        3.1 · Who owns the row height
                    </h3>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Now:</strong>{" "}
                        nobody. <code>maps/grid.scss</code> sets{" "}
                        <code>padding: space/15 space/30</code> and{" "}
                        <code>line-height: leading-lg</code>, and 36px is the sum
                        (6 + 24 + 6). The map comment even records a first pass that
                        landed 6px short — that is the instability, on the record.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Proposed:</strong>{" "}
                        the row declares <code>height: var(--table-row-h)</code>,{" "}
                        <code>padding-block: 0</code>, and{" "}
                        <code>vertical-align: middle</code>. Vertical space now comes
                        from centring, not from padding — padding stops being a spacing
                        token and becomes the leftover tolerance.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Why:</strong> a
                        table with actions and a table without must line up, and that
                        is only true if the number is declared rather than computed. It
                        also makes virtualisation possible later — windowed rendering
                        needs a known row height up front.
                    </p>
                </div>

                <div class="flex flex-col gap-2 rounded-md border border-global-border bg-surface-background p-4">
                    <h3 class="text-sm font-semibold text-global-text">
                        3.2 · Removing the padding is only half the fix
                    </h3>
                    <p class="text-sm text-global-text-subtle">
                        The instinct to strip the cell's vertical padding so a button
                        fits is correct{" "}
                        <strong class="font-medium text-global-text">
                            only if a height is already declared
                        </strong>
                        . On its own it stabilises nothing — it transfers control of the
                        row height from the padding token to whichever control happens
                        to be tallest. The table looks right today and drifts the moment
                        someone adds a status tag or a slightly larger icon button.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Why it matters here:</strong>{" "}
                        <code>height</code> on a <code>td</code> is a CSS{" "}
                        <em>minimum</em>, not a maximum. Declaring 36px does not stop a
                        34px control from stretching the row — enforcement has to come
                        from the control ladder (3.3), never from the table CSS.
                    </p>
                </div>

                <div class="flex flex-col gap-2 rounded-md border border-global-border bg-surface-background p-4">
                    <h3 class="text-sm font-semibold text-global-text">
                        3.3 · The control ladder — the real blocker
                    </h3>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Now:</strong> the
                        DS Button has one height. Its variant set is{" "}
                        <code>Primary / Neutral / Subtle / Danger / Link Button</code> —
                        there is no <code>Size</code> axis — and our tokens compute to{" "}
                        <code>16 + 2×8 + 2×1 = 34px</code>. In a 36px row that is 1px of
                        tolerance; in a 24px Compact row it overflows by 10px.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Proposed:</strong>{" "}
                        cap in-row controls at <code>row − space/20</code> (28px at md),
                        re-centring the label via <code>line-height</code> since{" "}
                        <code>padding-block</code> is zeroed.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Caveat:</strong>{" "}
                        this is a table-scoped cap on <code>Button</code> only — the
                        control that actually breaks the row today.{" "}
                        <code>LookupField</code> and <code>TextField</code> (inline
                        editing) need the same treatment, and a table-scoped cap will
                        drift from the DS the moment the Button changes. The correct fix
                        is a DS-owned small size on those components. That is question 1
                        below.
                    </p>
                </div>

                <div class="flex flex-col gap-2 rounded-md border border-global-border bg-surface-background p-4">
                    <h3 class="text-sm font-semibold text-global-text">
                        3.4 · The header follows the body density
                    </h3>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Now:</strong> the
                        DS-reconciled header cell is{" "}
                        <strong class="font-medium text-global-text">38px</strong>{" "}
                        (space/10 4 + space/15 6 + line 18 + 6 + 4) against a{" "}
                        <strong class="font-medium text-global-text">36px</strong> body
                        row. A 2px mismatch nobody chose.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Proposed:</strong>{" "}
                        both read the same density token, so the header is 36px at md
                        and scales with every step.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Why:</strong> a
                        header that doesn't match its body makes the table read as two
                        components stacked, and breaks alignment with any adjacent
                        table just as content drift does. This is a deliberate 2px
                        deviation from the DS node — question 2 below.
                    </p>
                </div>

                <div class="flex flex-col gap-2 rounded-md border border-global-border bg-surface-background p-4">
                    <h3 class="text-sm font-semibold text-global-text">
                        3.5 · Density is a named level, applied per view
                    </h3>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Now:</strong>{" "}
                        <code>mod="compact"</code> is set per <code>Grid</code>, so two
                        grids in one view can legally disagree — the same failure as
                        content drift, just chosen deliberately.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        <strong class="font-medium text-global-text">Proposed:</strong>{" "}
                        five named levels, never a free value, and set once per view
                        rather than per table. <code>density-xs</code> supersedes{" "}
                        <code>compact</code> — do not combine them.
                    </p>
                </div>
            </div>
        </section>

        {/* ── 4. OPEN QUESTIONS FOR THE DESIGNER ───────────────────────────── */}
        <section class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
                <h2 class="text-sm font-semibold text-global-text">
                    4 · Open questions — needs designer sign-off before Figma
                </h2>
                <p class="text-sm text-global-text-subtle">
                    Everything above is code only; the DS was not touched. These five
                    items are the deviations that need a decision before any of this
                    goes back into the Telco DS file.
                </p>
            </div>

            <div class="flex flex-col gap-2 rounded-md border border-warrning-border bg-warrning-background-subtle p-4">
                <p class="text-sm text-warrning-text">
                    <strong class="font-medium">1 · A small control size.</strong> Add
                    a <code>Size</code> axis (28px) to DS Button, Select Field and Icon
                    Button so a table-compatible control is DS-owned, instead of us
                    capping heights inside the table.
                </p>
                <p class="text-sm text-warrning-text">
                    <strong class="font-medium">2 · Header 38px or body 36px.</strong>{" "}
                    One of the two numbers has to move. Which?
                </p>
                <p class="text-sm text-warrning-text">
                    <strong class="font-medium">
                        3 · Is Compact read-only?
                    </strong>{" "}
                    A 24px row cannot carry a conforming control. Confirm that Compact
                    is for scanning only, or raise it to 32px.
                </p>
                <p class="text-sm text-warrning-text">
                    <strong class="font-medium">4 · Three new ladder steps.</strong>{" "}
                    Approve, reject, or re-number <code>sm</code> 32 /{" "}
                    <code>lg</code> 40 / <code>xl</code> 48.
                </p>
                <p class="text-sm text-warrning-text">
                    <strong class="font-medium">5 · Overflow is a designed state.</strong>{" "}
                    Fixed rows need decisions for long text (truncate + tooltip),
                    multi-value cells (cap + "+4" popover), two-line cells (a second
                    named height, applied table-wide) and expandable detail. None of it
                    is free, and none of it exists in the DS yet.
                </p>
            </div>
        </section>
    </div>
));
