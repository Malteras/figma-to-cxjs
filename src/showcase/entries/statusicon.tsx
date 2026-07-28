import { createFunctionalComponent } from "cx/ui";
import { Icon } from "cx/widgets";

import { StatusIcon } from "../../components/statusicon";

/**
 * Showcase entry for the Telco DS **Status Icon** (section `4565:802` → set `4568:672`),
 * renamed from the mis-named DS "Tree icons". Mapped as a custom kind-3 component (no cx
 * Chip/Badge widget; see `components/statusicon/model.ts`).
 *
 * A static, fixed two-chip segmented pill in four mods — Default (neutral) / Positive /
 * Warning / Danger — a neutral left "type" glyph + a right "status" glyph tinted by
 * `mod`. The DS master's `List` + `Check circle` are placeholders, so both glyphs are
 * supplied per use.
 *
 * The pair has no interactive state in the DS (no State axis) — purely presentational,
 * so there are no hover/focus states to spec (pitfalls P6 does not apply).
 */
export const StatusIconShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Status Icon</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (cx has no chip/badge widget). A fixed segmented pill: a
                neutral left <em>type</em> glyph + a right <em>status</em> glyph tinted by{" "}
                <code>mod</code> — neutral <code>Default</code>, plus semantic{" "}
                <code>positive</code> / <code>warning</code> / <code>danger</code>. Both
                glyphs are supplied per use (<code>typeIcon</code> /{" "}
                <code>statusIcon</code>). Renamed from the DS's mis-named &ldquo;Tree
                icons&rdquo;.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Mods (type + status)
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <StatusIcon
                    typeIcon={<Icon name="list" />}
                    statusIcon={<Icon name="check-circle" />}
                />
                <StatusIcon
                    typeIcon={<Icon name="list" />}
                    statusIcon={<Icon name="check-circle" />}
                    mod="positive"
                />
                <StatusIcon
                    typeIcon={<Icon name="list" />}
                    statusIcon={<Icon name="alert-circle" />}
                    mod="warning"
                />
                <StatusIcon
                    typeIcon={<Icon name="list" />}
                    statusIcon={<Icon name="x-circle" />}
                    mod="danger"
                />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                In context &mdash; tree rows (swappable type + status glyphs)
            </h2>
            <div class="flex flex-col gap-2 p-5 rounded-md border border-global-border bg-surface-background">
                <div class="flex items-center gap-2">
                    <StatusIcon
                        typeIcon={<Icon name="server" />}
                        statusIcon={<Icon name="check-circle" />}
                        mod="positive"
                    />
                    <span class="text-sm text-global-text">1.1 Allocate - VLAN</span>
                </div>
                <div class="flex items-center gap-2">
                    <StatusIcon
                        typeIcon={<Icon name="server" />}
                        statusIcon={<Icon name="x-circle" />}
                        mod="danger"
                    />
                    <span class="text-sm text-global-text">2.1 Reserve IP Subnet</span>
                </div>
                <div class="flex items-center gap-2">
                    <StatusIcon
                        typeIcon={<Icon name="list" />}
                        statusIcon={<Icon name="alert-circle" />}
                        mod="warning"
                    />
                    <span class="text-sm text-global-text">2.3 Update Edge Router</span>
                </div>
            </div>
        </section>
    </div>
));
