import { createFunctionalComponent } from "cx/ui";
import { Button, Switch } from "cx/widgets";

import { Card } from "../../components/card";
import { Section } from "../../components/section";

/**
 * Combined showcase for the Telco DS **"Section & Card"** frame (node `100:125`) —
 * one nav entry covering both, as the DS groups them.
 *
 * - **Section** (cx `Section` widget wrapper, node `131:269`): the elevated titled
 *   panel. Demoed with a header-slot action + body content, a live collapsible
 *   instance (click `«` → 42px rail → `»` back), and a primary+secondary split card.
 * - **Card** (standalone catalog component, node `249:413`): the flat bordered box,
 *   `subtle` / `neutral` mods.
 *
 * ⚠️ DELIBERATE EXCEPTION to the catalog-wide rule that a demo block is a `Section`.
 * This is the entry that DEMONSTRATES Section and Card, so wrapping each demo in a
 * Section would put a panel inside a panel and you could no longer tell which one is
 * the specimen. The headings here stay plain markup on purpose; every other entry uses
 * the real components. (Nothing is hand-rolling a demo BOX here either — the boxes on
 * this page are the components themselves.)
 */
export const SectionShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Section &amp; Card</h1>
            <p class="text-sm text-global-text-subtle">
                Section → the cx <code>Section</code> widget (elevated titled panel,
                collapsible rail, secondary continuation panel). Card → a standalone
                catalog component (flat bordered box, subtle / neutral).
            </p>
        </header>

        {/* ── Section — header slot + body ────────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Section — title, header-slot action, body content
            </h2>
            <p class="text-sm text-global-text-subtle">
                The header slot (right of the title) holds section-level actions; the
                body is an open slot for any widgets.
            </p>
            <div class="w-80">
                <Section
                    title="Title"
                    icon="search"
                    headerSlot={<Button mod="hollow" text="Edit" />}
                >
                    <div class="flex flex-col gap-3 p-2">
                        <Switch label="Enabled" value={true} />
                        <p class="text-sm text-global-text">
                            Section body — any widgets go here.
                        </p>
                    </div>
                </Section>
            </div>
        </section>

        {/* ── Section — collapsible rail ──────────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Section — collapsible (click « to collapse into the rail, » to expand)
            </h2>
            <div class="w-80 h-60">
                <Section
                    className="h-full"
                    title="Title"
                    icon="search"
                    collapsible
                >
                    <p class="text-sm text-global-text p-2">
                        Click the double-chevron to collapse this section into a 42px
                        rail; the rail’s » expands it back.
                    </p>
                </Section>
            </div>
        </section>

        {/* ── Section — primary + secondary split card ────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Section — primary + secondary (one split card)
            </h2>
            <p class="text-sm text-global-text-subtle">
                A section split into two flush pieces: a primary (header + body, square
                bottom) and a secondary (no header, square top, rounded bottom). Stacked
                with no gap they read as a single card with a divider.
            </p>
            <div class="w-80 flex flex-col">
                {/* Primary — square bottom so it butts flush against the secondary. */}
                <Section title="Title" icon="search" className="rounded-b-none">
                    <p class="text-sm text-global-text p-2">Primary — header + body.</p>
                </Section>
                <Section secondary>
                    <p class="text-sm text-global-text p-2">
                        Secondary — no header, continues the card below.
                    </p>
                </Section>
            </div>
        </section>

        {/* ── Card ────────────────────────────────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Card — subtle / neutral
            </h2>
            <div class="flex flex-wrap gap-4">
                <div class="w-64">
                    <Card mod="subtle">
                        <p class="text-sm text-global-text">
                            Subtle — transparent fill, 1px border.
                        </p>
                    </Card>
                </div>
                <div class="w-64">
                    <Card mod="neutral">
                        <p class="text-sm text-global-text">
                            Neutral — strong/background-alt fill, 1px border.
                        </p>
                    </Card>
                </div>
            </div>
        </section>
    </div>
));
