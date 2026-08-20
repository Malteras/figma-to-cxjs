import { createModel } from "cx/data";
import { createFunctionalComponent, expr } from "cx/ui";
import { Tab } from "cx/widgets";

import { Section } from "../../components/section";
import { Tabbar } from "../../components/tabbar";

/**
 * Showcase entry for the Telco DS **Tabbar** (node `15:30`). The container is the
 * catalog `Tabbar`; each tab is a cx `Tab` widget reconciled to the DS in
 * `src/theme/maps/tab.scss`.
 *
 * Both examples are LIVE: each `Tab` writes its `tab` value to a shared `value`
 * binding on click, the matching tab renders active (white pill + `elevation/30`
 * shadow), and the content panel below swaps to match the selected tab. Tab in
 * with the keyboard to see the DS teal focus ring — cx prevents mouse-focus on
 * tabs, so the ring is keyboard-only.
 *
 * - **Default** — segmented pill (gray `strong/background-indent` container, all
 *   corners rounded, 2px inset). The content sits in a separate card below.
 * - **Secondary Navigation** — folder tabs (DS node `4826:10914`): the container
 *   rounds only its top corners with no inset, and the tabs are folder-shaped
 *   (top corners rounded, flat bottom) so the active tab merges into the content
 *   panel it sits on.
 */
const { $page } = createModel<{
    $page: {
        primaryTab: string;
        secondaryTab: string;
    };
}>();

/** Panel copy per Default tab — keyed by the tab's `tab` value. */
const PRIMARY_CONTENT: Record<string, string> = {
    overview:
        "Account overview — plan, balance, and quick actions at a glance.",
    activity:
        "Recent activity — calls, messages, and data sessions from the last 30 days.",
    usage: "Usage this cycle — 12.4 GB of 20 GB data and 340 minutes used.",
    billing: "Billing — next invoice €39.00 on 1 Aug, autopay enabled.",
    settings:
        "Settings — manage SIM, roaming, and notification preferences here.",
};

/** Panel copy per Secondary Navigation tab — keyed by the tab's `tab` value. */
const SECONDARY_CONTENT: Record<string, string> = {
    details: "Details — device IMEI, contract term, and activation date.",
    history: "History — payment and plan-change history for this line.",
    notes: "Notes — internal annotations added by support agents.",
};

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
                teal <code>global/text-accent</code> ring. Click a tab in either
                example — the panel below follows the selection.
            </p>
        </header>

        <Section title="Default — segmented pill" className="w-fit">
            <div class="flex flex-col gap-4">
                <p class="text-sm text-global-text-subtle">
                    The active tab is the white pill; the container carries the gray{" "}
                    <code>strong/background-indent</code> fill with all corners
                    rounded. The content card sits separately below.
                </p>
                {/* No `mod` — the DS "Default" pill IS the baseline look. */}
                <Tabbar>
                    <Tab tab="overview" value={$page.primaryTab} text="Overview" default />
                    <Tab tab="activity" value={$page.primaryTab} text="Activity" />
                    <Tab tab="usage" value={$page.primaryTab} text="Usage" />
                    <Tab tab="billing" value={$page.primaryTab} text="Billing" />
                    <Tab tab="settings" value={$page.primaryTab} text="Settings" />
                </Tabbar>
                <p
                    class="max-w-md text-sm text-global-text"
                    text={expr($page.primaryTab, (t) => PRIMARY_CONTENT[t] ?? "")}
                />
            </div>
        </Section>

        <Section title="Secondary Navigation — folder tabs">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    The container rounds only its top corners and hugs its tabs (no
                    inset); each tab is a folder shape (top corners rounded, flat
                    bottom) so the active tab merges into the content panel below it.
                </p>
                <div class="flex flex-col w-fit">
                    <Tabbar mod="secondary">
                        <Tab mod="secondary" tab="details" value={$page.secondaryTab} text="Details" default />
                        <Tab mod="secondary" tab="history" value={$page.secondaryTab} text="History" />
                        <Tab mod="secondary" tab="notes" value={$page.secondaryTab} text="Notes" />
                    </Tabbar>
                    {/* No top border: the folder strip sits flush on the panel's top
                        edge, so the active (white, shadow-less) tab merges seamlessly
                        into the panel. Border-x + border-b keep the panel outlined.
                        This IS the demo's content panel, not a demo-box wrapper — its
                        shape is what the folder tabs merge into, so it stays bespoke. */}
                    <p
                        class="w-80 p-5 rounded-b-md rounded-tr-md border-x border-b border-global-border bg-surface-background text-sm text-global-text"
                        text={expr(
                            $page.secondaryTab,
                            (t) => SECONDARY_CONTENT[t] ?? "",
                        )}
                    />
                </div>
            </div>
        </Section>
    </div>
));
