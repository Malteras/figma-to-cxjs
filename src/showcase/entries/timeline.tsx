import { createFunctionalComponent } from "cx/ui";

import { Timeline } from "../../components/timeline";
import { TimelineItem } from "../../components/timeline/model";

/**
 * Showcase entry for the custom kind-3 **`Timeline`** component — the Telco DS files this
 * node as "Vertical Wizard", but it is an activity/event log, not a step-wizard, and cx
 * ships no timeline widget (see `components/timeline/model.ts`).
 *
 * A vertical stack of status rows joined by a connector line. Each row's `mod`
 * (success / error / warning / default) tints its badge + line and picks its glyph
 * (check / ✕ / circle / clock). `detail` accepts newlines; the last row drops the line
 * automatically. Non-interactive read-only log (the DS specs no hover/focus).
 */
const events: TimelineItem[] = [
    {
        mod: "success",
        heading: "Service selected",
        detail: "Broadband L2\nVLAN 120\nQoS profile: gold",
        date: "May 26, 2026 09:02",
    },
    {
        mod: "success",
        heading: "IP Subnet successfully reserved",
        detail: "10.20.0.0/24",
        date: "May 26, 2026 09:03",
    },
    {
        mod: "default",
        heading: "Aggregation in progress",
        detail: "Waiting for edge router",
        date: "May 26, 2026 09:04",
    },
    {
        mod: "warning",
        heading: "Manual review required",
        detail: "Capacity threshold near limit",
        date: "May 26, 2026 09:05",
    },
    {
        mod: "error",
        heading: "Edge router update failed",
        detail: "Timeout after 30s",
        date: "May 26, 2026 09:06",
    },
];

export const TimelineShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Timeline</h1>
            <p class="text-sm text-global-text-subtle">
                Custom <code>Timeline</code> component (cx has no timeline widget; the DS
                files it as <em>Vertical Wizard</em>, but it is an event log, not a
                stepper). A
                vertical event log: each row carries its own status <code>mod</code> —{" "}
                <code>success</code> (check) / <code>error</code> (✕) /{" "}
                <code>warning</code> (circle) / <code>default</code> (clock) — which tints
                the badge + connector line. <code>detail</code> supports multiple lines and
                a right-aligned <code>date</code> sits opposite the heading.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Event log — all four mods
            </h2>
            <div class="p-5 rounded-md border border-global-border bg-surface-background">
                <Timeline items={events} />
            </div>
        </section>
    </div>
));
