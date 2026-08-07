import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { PanelHeader } from "../../components/panel-header";
import { Section } from "../../components/section";

/**
 * Demo-only store. The composed demos share ONE flag between the header's chevron and
 * the section's body fold, so it cannot be private to either — see
 * `components/section/model.ts` → `bodyCollapsed`. Two independent demos, two flags.
 */
const { $page } = createModel<{
    $page: {
        /** shared collapse flag for the first composed demo */
        panelFolded: boolean;
        /** shared collapse flag for the title-slot demo */
        actionsFolded: boolean;
    };
}>();

/**
 * Showcase for the Telco DS **"Panel Header"** (page "Page Header" `1883:3867`, set
 * `1878:3849`) — the title block at the top of a page or panel.
 *
 * **Leads with the composed form** (`<Section header={<PanelHeader/>}>`), which is how
 * this component is meant to be used here: a page heading belongs IN the panel's header,
 * and its chevron folds the panel shut. The bare-pane form comes last, as the DS's own
 * example of the component in isolation.
 *
 * One thing the composed demos make visible: a Panel Header has TWO content regions once
 * it is a Section's header — its own content block (inside the header, above the fold)
 * and the Section body (below it). Both fold from the one chevron.
 *
 * The DS "Example" frame (`1883:3881`) fills the content block with three **Labeled
 * Container** instances (a small grey label over a value). That is a separate DS
 * component nobody has mapped yet, so the last demo approximates the shape with plain
 * markup rather than pretending a catalog component exists.
 */
export const PanelHeaderShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Panel Header</h1>
            <p class="text-sm text-global-text-subtle">
                A page or panel’s title block: heading, optional collapse button, an open
                slot filling the rest of that row, a grey subtitle, and an open content
                block. It has no fill of its own — normally it goes in a Section’s header,
                where its chevron folds the whole panel.
            </p>
        </header>

        {/* ── The standard usage: a Section's header ──────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                In a Section’s header — the chevron folds the whole panel
            </h2>
            <p class="text-sm text-global-text-subtle">
                The header replaces the Section’s own header row, and one shared flag lets
                its chevron fold the body downwards while the heading stays put. Click ⌃
                to fold, ⌄ to open.
            </p>
            <Section
                header={
                    <PanelHeader
                        title="Page Heading"
                        subtitle="Page Subheading"
                        collapsible
                        collapsed={$page.panelFolded}
                    />
                }
                bodyCollapsed={$page.panelFolded}
            >
                <div class="flex flex-col gap-2 p-2">
                    <p class="text-sm text-global-text">
                        Section body — folds away with the header’s chevron.
                    </p>
                    <div>
                        <Button mod="hollow" text="A body action" />
                    </div>
                </div>
            </Section>
        </section>

        {/* ── Title slot ─────────────────────────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Title slot — page-level actions beside the heading
            </h2>
            <p class="text-sm text-global-text-subtle">
                The slot fills the rest of the heading row, so actions in it can sit hard
                right. They stay reachable while the panel is folded — only the body goes.
            </p>
            <Section
                header={
                    <PanelHeader
                        title="Page Heading"
                        subtitle="Page Subheading"
                        collapsible
                        collapsed={$page.actionsFolded}
                        titleSlot={
                            <div class="flex gap-2 ml-auto">
                                <Button mod="hollow" text="Export" />
                                <Button mod="primary" text="New" />
                            </div>
                        }
                    />
                }
                bodyCollapsed={$page.actionsFolded}
            >
                <p class="text-sm text-global-text p-2">
                    Section body — a table, a form, whatever the page is about.
                </p>
            </Section>
        </section>

        {/* ── The header's own content block ──────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                The header’s own content block — summary values under the subtitle
            </h2>
            <p class="text-sm text-global-text-subtle">
                Distinct from the Section body: this block belongs to the header itself,
                which is where the DS puts a row of labelled values. Shown without a
                chevron, so nothing folds.
            </p>
            <Section
                header={
                    <PanelHeader title="Page Heading" subtitle="Page Subheading">
                        <div class="flex gap-8 pt-3">
                            <div class="flex flex-col">
                                <span class="text-label-md text-global-text-subtle">
                                    Label
                                </span>
                                <span class="text-label-md">Value</span>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-label-md text-global-text-subtle">
                                    Label
                                </span>
                                <span class="text-label-md">Value</span>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-label-md text-global-text-subtle">
                                    Label
                                </span>
                                <span class="text-label-md">Value</span>
                            </div>
                        </div>
                    </PanelHeader>
                }
            >
                <p class="text-sm text-global-text p-2">Section body.</p>
            </Section>
        </section>

        {/* ── Standalone, the DS's own example ────────────────────────────────── */}
        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Standalone on a bare pane — how the DS draws it
            </h2>
            <p class="text-sm text-global-text-subtle">
                The DS example frame puts the header straight onto a plain surface with no
                card around it, and its chevron then folds only its own subtitle and
                content block. Still supported, but the composed form above is the one to
                reach for.
            </p>
            <div class="bg-surface-background rounded-md p-6">
                <PanelHeader
                    title="Page Heading"
                    subtitle="Page Subheading"
                    collapsible
                >
                    <p class="text-sm text-global-text pt-3">
                        The header’s content block — folds with the chevron. Nothing
                        outside the header is affected.
                    </p>
                </PanelHeader>
            </div>
        </section>
    </div>
));
