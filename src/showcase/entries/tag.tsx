import { createFunctionalComponent } from "cx/ui";
import { Icon } from "cx/widgets";

import { Tag } from "../../components/tag";

/**
 * Showcase entry for the Telco DS **Tag** (section `201:636` → set `204:654`). Mapped
 * as a custom kind-3 component (no cx Tag widget; see `components/tag/model.ts`).
 *
 * A static status chip in four mods — Default (neutral) / Positive / Warning / Danger
 * — each a `{mod}/background-subtle` fill under a `{mod}/text` colour, led by a status
 * dot (the DS `dot-circle`, shown by default per the user's "semantic status dot"
 * choice). The last demo overrides the dot with a custom `icon`.
 *
 * The Tag has no interactive state in the DS (no State axis, no ✕) — it is purely
 * presentational, so there are no hover/focus states to spec (pitfalls P6 does not
 * apply).
 */
export const TagShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Tag</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (cx has no Tag widget). A static status chip: a
                leading dot + label, coloured by <code>mod</code>. Neutral{" "}
                <code>Default</code>, plus semantic <code>positive</code> /{" "}
                <code>warning</code> / <code>danger</code>. Pass <code>icon</code> to
                replace the dot with a custom glyph.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Mods
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Tag text="Default" />
                <Tag text="Positive" mod="positive" />
                <Tag text="Warning" mod="warning" />
                <Tag text="Danger" mod="danger" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Custom icon (<code>icon</code> overrides the dot)
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Tag
                    text="Verified"
                    mod="positive"
                    icon={<Icon name="check" class="size-4" />}
                />
            </div>
        </section>
    </div>
));
