import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Tab } from "cx/widgets";

import { Tabbar } from "../../components/tabbar";

/**
 * Showcase entry for the Telco DS **Tabbar** (node `15:30`). The container is the
 * catalog `Tabbar`; each tab is a cx `Tab` widget reconciled to the DS in
 * `src/theme/maps/tab.scss`.
 *
 * The tabs are LIVE: each `Tab` writes its `tab` value to a shared `value` binding
 * on click, and the matching tab renders active (white pill + `elevation/30`
 * shadow). Tab in with the keyboard to see the DS teal focus ring — cx prevents
 * mouse-focus on tabs, so the ring is keyboard-only. Both DS container mods are
 * shown; the tabs themselves are identical between them.
 *
 * - **Default** — the segmented pill (gray `strong/background-indent` container,
 *   all corners rounded, 2px inset).
 * - **Secondary Navigation** — folder tabs (only the top corners rounded, no
 *   inset) sitting above a content panel.
 */
const { $page } = createModel<{
    $page: {
        primaryTab: string;
        secondaryTab: string;
    };
}>();

export const TabbarShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Tabbar</h1>
            <p class="text-sm text-global-text-subtle">
                A strip of cx <code>Tab</code> widgets inside the catalog{" "}
                <code>Tabbar</code> container. The selected tab takes the{" "}
                <code>strong/background</code> white fill with an{" "}
                <code>elevation/30</code> shadow; hover tints with{" "}
                <code>strong/background-hover</code>; keyboard focus shows the DS
                teal <code>global/text-accent</code> ring. The DS{" "}
                <code>Mod</code> is the container style — the tabs are identical
                between the two.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Default — segmented pill
            </h2>
            <p class="text-sm text-global-text-subtle">
                Click a tab, or tab in and use the keyboard. The active tab is the
                white pill; the container carries the gray{" "}
                <code>strong/background-indent</code> fill with all corners rounded.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Tabbar mod="default">
                    <Tab tab="overview" value={$page.primaryTab} text="Overview" default />
                    <Tab tab="activity" value={$page.primaryTab} text="Activity" />
                    <Tab tab="usage" value={$page.primaryTab} text="Usage" />
                    <Tab tab="billing" value={$page.primaryTab} text="Billing" />
                    <Tab tab="settings" value={$page.primaryTab} text="Settings" />
                </Tabbar>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Secondary Navigation — folder tabs
            </h2>
            <p class="text-sm text-global-text-subtle">
                Only the container's top corners round, and it hugs its tabs (no
                inset) so the strip attaches to the content panel below it.
            </p>
            <div class="w-fit">
                <Tabbar mod="secondary">
                    <Tab tab="details" value={$page.secondaryTab} text="Details" default />
                    <Tab tab="history" value={$page.secondaryTab} text="History" />
                    <Tab tab="notes" value={$page.secondaryTab} text="Notes" />
                </Tabbar>
                <div class="p-5 rounded-b-md border border-global-border bg-surface-background text-sm text-global-text-subtle">
                    Content panel — the folder strip attaches to the top edge.
                </div>
            </div>
        </section>
    </div>
));
